import { useState, useCallback, useRef } from 'react';
import { uploadImages, analyzeProduct, startWorkflow } from '../api/client';

export default function useWorkflow() {
  const [step, setStep] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [imageIds, setImageIds] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [progress, setProgress] = useState({ current: 0, total: 0, step: 0, totalSteps: 30, percent: 0 });
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  const [settings, setSettings] = useState({
    imageType: 'detail',
    platform: 'smart_match',
    requirements: '',
    language: 'no-text',
    model: 'sdxl',
    aspectRatio: '3:4',
    resolution: '4K',
    count: 1,
    strength: 0.65,
  });

  const handleUpload = useCallback(async (files) => {
    setLoading(true);
    setError(null);
    try {
      const data = await uploadImages(files);
      if (data.error) {
        setError(data.error);
        return;
      }
      const newFiles = data.files.filter(f => !f.error);
      setUploadedFiles(prev => [...prev, ...newFiles.map((f, i) => ({
        ...f,
        file: files[i],
        preview: URL.createObjectURL(files[i]),
      }))]);
      setImageIds(prev => [...prev, ...newFiles.map(f => f.file_id)]);
    } catch (e) {
      setError('上传失败：' + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRemoveFile = useCallback((index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    setImageIds(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (imageIds.length === 0) {
      setError('请先上传商品图片');
      return;
    }
    setLoading(true);
    setError(null);
    setStep(1);
    setMessage('正在分析商品特征...');

    try {
      const data = await analyzeProduct(imageIds, settings.requirements);
      if (data.error) {
        setError(data.error);
        setStep(0);
        return;
      }
      setAnalysis(data.analysis);
      setStep(2);
      setMessage(data.warning || '分析完成，请确认生成方案');
    } catch (e) {
      setError('分析失败：' + e.message);
      setStep(0);
    } finally {
      setLoading(false);
    }
  }, [imageIds, settings.requirements]);

  const handleGenerate = useCallback(async () => {
    if (!analysis) return;

    setError(null);
    setStep(3);
    setMessage('正在启动图片生成...');
    setProgress({ current: 0, total: 0, step: 0, totalSteps: 30, percent: 0 });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const body = await startWorkflow(imageIds, {
        image_type: settings.imageType,
        platform: settings.platform,
        requirements: settings.requirements,
        language: settings.language,
        aspect_ratio: settings.aspectRatio,
        resolution: settings.resolution,
        count: settings.count,
        strength: settings.strength,
      }, analysis, controller.signal);

      const reader = body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          let eventType = '';
          let eventData = '';
          for (const line of part.split('\n')) {
            if (line.startsWith('event: ')) eventType = line.slice(7);
            if (line.startsWith('data: ')) eventData = line.slice(6);
          }
          if (!eventType || !eventData) continue;

          try {
            const data = JSON.parse(eventData);
            if (eventType === 'progress') {
              setProgress({
                current: data.current,
                total: data.total,
                step: data.step,
                totalSteps: data.total_steps,
                percent: data.percent
              });
              setMessage(`生成中 ${data.percent}% (${data.current}/${data.total})`);
            } else if (eventType === 'complete') {
              setGeneratedImages(data.images);
              setStep(4);
              setMessage('生成完成');
            }
          } catch (e) {
            // skip
          }
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        setError('生成失败：' + e.message);
        setStep(2);
      }
    }
  }, [imageIds, settings, analysis]);

  const reset = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setStep(0);
    setAnalysis(null);
    setGeneratedImages([]);
    setProgress({ current: 0, total: 0, step: 0, totalSteps: 30, percent: 0 });
    setMessage('');
    setError(null);
    setLoading(false);
  }, []);

  return {
    step, settings, setSettings,
    uploadedFiles, imageIds,
    analysis, setAnalysis,
    generatedImages, progress,
    message, error, loading,
    handleUpload, handleRemoveFile,
    handleAnalyze, handleGenerate, reset,
  };
}

import NavBar from './components/NavBar';
import StepFlow from './components/StepFlow';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import useWorkflow from './hooks/useWorkflow';
import './index.css';

function App() {
  const {
    step, settings, setSettings,
    uploadedFiles, imageIds,
    analysis, generatedImages,
    progress, message, error, loading,
    handleUpload, handleRemoveFile,
    handleAnalyze, handleGenerate, reset,
  } = useWorkflow();

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <NavBar />
      <StepFlow currentStep={step} />

      <div className="flex-1 min-h-0 flex justify-center p-4">
        <div className="w-3/5 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {error && (
            <div className="px-4 pt-3">
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}

          <div className="flex flex-1 min-h-0">
            <InputPanel
              settings={settings}
              setSettings={setSettings}
              uploadedFiles={uploadedFiles}
              onUpload={handleUpload}
              onRemove={handleRemoveFile}
              onAnalyze={handleAnalyze}
              loading={loading}
              step={step}
            />
            <ResultPanel
              step={step}
              analysis={analysis}
              generatedImages={generatedImages}
              progress={progress}
              message={message}
              onGenerate={handleGenerate}
              onReset={reset}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

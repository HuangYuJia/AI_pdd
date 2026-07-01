import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 300000,
});

export async function uploadImages(files) {
  const formData = new FormData();
  files.forEach(f => formData.append('files', f));
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteUpload(fileId) {
  const { data } = await api.delete(`/upload/${fileId}`);
  return data;
}

export async function analyzeProduct(imageIds, requirements = '') {
  const { data } = await api.post('/analyze', { image_ids: imageIds, requirements });
  return data;
}

export async function generateImages(req) {
  const { data } = await api.post('/generate', req);
  return data;
}

export async function startWorkflow(imageIds, settings, analysis, signal) {
  const response = await fetch('/api/workflow/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_ids: imageIds, settings, analysis }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  if (!response.body) {
    throw new Error('Response body is null');
  }

  return response.body;
}

export default api;

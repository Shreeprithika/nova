const BASE = '/api';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.errors = data?.errors || null;
    this.data = data;
  }
}

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const options = { method, credentials: 'include', headers: {} };
  if (body !== undefined) {
    if (isForm) {
      options.body = body;
    } else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }
  let response;
  try {
    response = await fetch(`${BASE}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json().catch(() => ({})) : await response.text();
  if (!response.ok) {
    const firstFieldError = typeof data === 'object' && data?.errors ? Object.values(data.errors).find(Boolean) : '';
    const message = typeof data === 'string' ? data : data.error || firstFieldError || 'Request failed. Please try again.';
    throw new ApiError(message, response.status, typeof data === 'object' ? data : null);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData, isForm: true }),
  putUpload: (path, formData) => request(path, { method: 'PUT', body: formData, isForm: true }),
};

export function qs(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

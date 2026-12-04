const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
).replace(/\/$/, '');

const TOKEN_KEY = 'jarvis_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('jarvis_user');
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';

  const isIdempotent = !options.method || ['GET', 'HEAD', 'OPTIONS'].includes(String(options.method).toUpperCase());
  const maxRetries = isIdempotent ? 2 : 0;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    let response;
    try {
      response = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
    } catch (error) {
      throw new Error(`Cannot reach JARVIS backend at ${API_BASE}. Start the backend with "npm run dev".`);
    }

    const text = await response.text();
    let data = {};
    if (text) {
      try { data = JSON.parse(text); }
      catch { throw new Error(`Backend returned invalid JSON (${response.status}): ${text.slice(0, 200)}`); }
    }

    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new CustomEvent('jarvis:auth-expired'));
      throw new Error(data?.message || 'Session expired. Please login again.');
    }

    if (response.status === 429 && attempt < maxRetries && isIdempotent) {
      const retryHeader = Number(response.headers.get('Retry-After'));
      const retryMs = data?.retryAfterMs ? Number(data.retryAfterMs) : (Number.isFinite(retryHeader) ? retryHeader * 1000 : 1000 * (attempt + 1));
      await sleep(Math.min(Math.max(retryMs, 500), 5000));
      continue;
    }

    if (!response.ok) {
      const err = new Error(data?.message || `Request failed with status ${response.status}`);
      err.status = response.status;
      err.code = data?.code;
      throw err;
    }

    return data;
  }

  throw new Error('Request failed after retries.');
}

export async function health() { return api('/health'); }

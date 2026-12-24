const BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, method = 'GET', body) {
  const isFile = body instanceof FormData;
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(!isFile && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: isFile ? body : body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  if (res.ok && res.headers.get('content-type')?.includes('application/pdf')) return res.blob();
  const data = await res.json().catch(() => ({ message: 'Cannot reach the server' }));
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.clear();
      window.location.href = '/login';
    }
    throw new Error(data.message);
  }
  return data;
}

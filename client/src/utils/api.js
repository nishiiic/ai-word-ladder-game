export async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (e) {
    return { error: 'Invalid JSON from server', raw: text };
  }
}

export async function fetchJson(url, options = {}) {
  try {
    const res = await fetch(url, options);
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      const message = (data && data.error) || res.statusText || 'Request failed';
      return { ok: false, status: res.status, error: message, data };
    }
    return { ok: true, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: e.message };
  }
}




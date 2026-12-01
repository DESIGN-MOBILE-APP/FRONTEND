// API client for the EXISTING Design CRM backend (same server, DB & JWT as the web portal at
// https://design.tescomanagement.com). Base comes from app.json -> expo.extra.apiUrl; the bearer
// token is kept in AsyncStorage. No separate backend, no hardcoded data.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const ROOT = String(
  (Constants.expoConfig && Constants.expoConfig.extra && Constants.expoConfig.extra.apiUrl) ||
    'https://backend-lsqq.onrender.com'
).replace(/\/$/, '');
const BASE = `${ROOT}/api`;

const TOKEN_KEY = 'design_token';
let memToken = null;
let onUnauthorized = null;

export const api_root = ROOT;
export const api_base = BASE;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function getToken() {
  if (memToken) return memToken;
  try { memToken = await AsyncStorage.getItem(TOKEN_KEY); } catch { memToken = null; }
  return memToken;
}
export async function setToken(t) {
  memToken = t || null;
  try { if (t) await AsyncStorage.setItem(TOKEN_KEY, t); else await AsyncStorage.removeItem(TOKEN_KEY); }
  catch { /* ignore */ }
}

export class ApiError extends Error {
  constructor(message, status, data) { super(message); this.status = status; this.data = data; }
}

// Core JSON request. `path` starts with '/', e.g. '/requests'.
export async function api(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = {};
  let payload;
  if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  if (auth) { const t = await getToken(); if (t) headers.Authorization = `Bearer ${t}`; }
  let res;
  try { res = await fetch(`${BASE}${path}`, { method, headers, body: payload, signal }); }
  catch { throw new ApiError('Network error — check your connection and try again.', 0); }
  if (res.status === 401 && auth) { await setToken(null); if (onUnauthorized) onUnauthorized(); throw new ApiError('Session ended — please log in again.', 401); }
  let data = null; const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }
  if (!res.ok) throw new ApiError((data && (data.message || data.error)) || `Request failed (${res.status})`, res.status, data);
  return data;
}

// Multipart upload (attachments / design files). `files`: [{ name, uri, type, fileName }].
export async function upload(path, { fields = {}, files = [], field = 'files', method = 'POST' } = {}) {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) form.append(k, typeof v === 'string' ? v : JSON.stringify(v)); });
  files.forEach((f) => form.append(field, { uri: f.uri, name: f.fileName || 'upload', type: f.type || 'application/octet-stream' }));
  const headers = {}; const t = await getToken(); if (t) headers.Authorization = `Bearer ${t}`;
  let res;
  try { res = await fetch(`${BASE}${path}`, { method, headers, body: form }); }
  catch { throw new ApiError('Upload failed — check your connection and try again.', 0); }
  if (res.status === 401) { await setToken(null); if (onUnauthorized) onUnauthorized(); throw new ApiError('Session ended — please log in again.', 401); }
  let data = null; const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }
  if (!res.ok) throw new ApiError((data && (data.message || data.error)) || `Upload failed (${res.status})`, res.status, data);
  return data;
}

// Authenticated file URL (for image preview / download via browser).
export function fileUrl(fileId, { download = false } = {}) {
  const base = `${BASE}/files/${fileId}`;
  return memToken ? `${base}?token=${encodeURIComponent(memToken)}${download ? '&download=1' : ''}` : base;
}

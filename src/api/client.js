// API client for the EXISTING Design CRM backend (same server, DB & JWT as the web portal at
// https://design.tescomanagement.com). Base comes from app.json -> expo.extra.apiUrl; the bearer
// token is kept in AsyncStorage. No separate backend, no hardcoded data.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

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

// Multipart upload helper (kept for compatibility; most uploads go through uploadFileBase64).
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

// Upload file bytes to GridFS the SAME way the web app does: POST /api/files with base64.
// Returns { fileId, name, type, size } — the fileId is then linked to a request/document.
export async function uploadFileBase64({ uri, name, type, size, entity = '', entityId = '', uploadedBy = '' }) {
  const dataBase64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  return api('/files', { method: 'POST', body: { entity, entityId, name, type: type || 'application/octet-stream', size: size || 0, uploadedBy, dataBase64 } });
}

// Authenticated file URL (token in query — used only as a last-resort fallback).
export function fileUrl(fileId, { download = false } = {}) {
  const base = `${BASE}/files/${fileId}`;
  return memToken ? `${base}?token=${encodeURIComponent(memToken)}${download ? '&download=1' : ''}` : base;
}

// Download a GridFS file WITH the bearer header (the backend protects /files/:id), then open it
// with the system viewer / share sheet. This is the reliable cross-platform way to view or save
// an attachment on a device — Linking.openURL cannot send the auth header.
export async function downloadAndOpenFile(fileId, name) {
  if (!fileId) throw new ApiError('This attachment has no file to open.', 0);
  const t = await getToken();
  const safe = String(name || `file-${fileId}`).replace(/[^\w.\-]+/g, '_');
  const target = `${FileSystem.cacheDirectory}${safe}`;
  const res = await FileSystem.downloadAsync(`${BASE}/files/${fileId}`, target, {
    headers: t ? { Authorization: `Bearer ${t}` } : {},
  });
  if (!res || res.status >= 400) throw new ApiError(`Could not download the file (${res ? res.status : 'no response'}).`, res ? res.status : 0);
  if (await Sharing.isAvailableAsync()) { await Sharing.shareAsync(res.uri); return res.uri; }
  throw new ApiError('Sharing is not available on this device.', 0);
}

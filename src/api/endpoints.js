// Endpoint helpers mapped 1:1 to the existing Design CRM REST API (/api/...). No new endpoints.
import { api, upload, uploadFileBase64 } from './client';

const qs = (o = {}) => {
  const p = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return p.length ? '?' + p.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&') : '';
};

export const AuthAPI = {
  login: (email, password) => api('/auth/login', { method: 'POST', auth: false, body: { email, password } }),
  me: () => api('/auth/me'),
  updateMe: (body) => api('/auth/me', { method: 'PUT', body }),
  changePassword: (body) => api('/auth/password', { method: 'PUT', body }),
  // Design Head account management
  listUsers: () => api('/auth/users'),
  createUser: (body) => api('/auth/users', { method: 'POST', body }),
  updateUser: (id, body) => api(`/auth/users/${id}`, { method: 'PUT', body }),
  resetUserPassword: (id, body) => api(`/auth/users/${id}/password`, { method: 'PUT', body }),
  setUserActive: (id, isActive) => api(`/auth/users/${id}/active`, { method: 'PUT', body: { isActive } }),
  deleteUser: (id) => api(`/auth/users/${id}`, { method: 'DELETE' }),
};

export const StatsAPI = {
  head: () => api('/stats/head'),
  team: () => api('/stats/team'),
};

// Files — GridFS store shared with the web app. Upload bytes (base64) to get a fileId, then
// link that fileId to a request/document. list/remove mirror the web client.
export const FilesAPI = {
  upload: (file) => uploadFileBase64(file), // { uri, name, type, size, entity?, entityId? }
  list: (entity, entityId) => api(`/files${qs({ entity, entityId })}`),
  remove: (fileId) => api(`/files/${fileId}`, { method: 'DELETE' }),
};

export const RequestsAPI = {
  list: (params) => api(`/requests${qs(params)}`),
  mine: () => api('/requests/mine'),
  create: (body) => api('/requests', { method: 'POST', body }),
  get: (id) => api(`/requests/${id}`),
  getProject: (id) => api(`/requests/${id}/project`),
  update: (id, body) => api(`/requests/${id}`, { method: 'PUT', body }),
  remove: (id) => api(`/requests/${id}`, { method: 'DELETE' }),
  assign: (id, body) => api(`/requests/${id}/assign`, { method: 'POST', body }),
  directAssign: (id, body) => api(`/requests/${id}/designer`, { method: 'PUT', body }),
  setStatus: (id, status) => api(`/requests/${id}/status`, { method: 'PUT', body: { status } }),
  submit: (id, body) => api(`/requests/${id}/submit`, { method: 'POST', body }),
  addComment: (id, text) => api(`/requests/${id}/comments`, { method: 'POST', body: { text } }),
  saveRequirement: (id, body) => api(`/requests/${id}/requirement`, { method: 'PUT', body }),
  // Link an already-uploaded file to the request (JSON { name, size, type, fileId }).
  addAttachment: (id, body) => api(`/requests/${id}/attachments`, { method: 'POST', body }),
  // Full flow: push the bytes to GridFS, then link the returned fileId to the request —
  // exactly what the web app does, so the attachment shows up on both platforms.
  uploadAttachment: async (id, file) => {
    const up = await uploadFileBase64({ ...file, entity: 'request', entityId: id });
    return api(`/requests/${id}/attachments`, { method: 'POST', body: { name: up.name, size: up.size, type: up.type, fileId: up.fileId } });
  },
  edit: (id, body) => api(`/requests/${id}/edit`, { method: 'PUT', body }),
  approve: (id, body) => api(`/requests/${id}/approve`, { method: 'POST', body }),
  reject: (id, body) => api(`/requests/${id}/reject`, { method: 'POST', body }),
  requestChanges: (id, body) => api(`/requests/${id}/request-changes`, { method: 'POST', body }),
};

export const DesignersAPI = {
  list: () => api('/designers'),
  create: (body) => api('/designers', { method: 'POST', body }),
  get: (id) => api(`/designers/${id}`),
  requests: (id) => api(`/designers/${id}/requests`),
  update: (id, body) => api(`/designers/${id}`, { method: 'PUT', body }),
  remove: (id) => api(`/designers/${id}`, { method: 'DELETE' }),
};

export const NotificationsAPI = {
  list: () => api('/notifications'),
  create: (body) => api('/notifications', { method: 'POST', body }),
  markAllRead: () => api('/notifications/read-all', { method: 'PUT' }),
  setRead: (id) => api(`/notifications/${id}/read`, { method: 'PUT' }),
  remove: (id) => api(`/notifications/${id}`, { method: 'DELETE' }),
};

export const DocumentsAPI = {
  list: (params) => api(`/documents${qs(params)}`),
  create: (body) => api('/documents', { method: 'POST', body }),
  get: (id) => api(`/documents/${id}`),
  remove: (id) => api(`/documents/${id}`, { method: 'DELETE' }),
};

export const DrawingsAPI = { list: (params) => api(`/drawings${qs(params)}`), get: (id) => api(`/drawings/${id}`) };
export const SubmittalsAPI = { list: (params) => api(`/submittals${qs(params)}`), get: (id) => api(`/submittals/${id}`) };
export const RevisionsAPI = { list: (params) => api(`/revisions${qs(params)}`), get: (id) => api(`/revisions/${id}`) };
export const BoqAPI = { list: (params) => api(`/boqs${qs(params)}`), get: (id) => api(`/boqs/${id}`) };
export const ActivitiesAPI = { list: (params) => api(`/activities${qs(params)}`) };

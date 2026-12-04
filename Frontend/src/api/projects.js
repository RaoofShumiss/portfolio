import { apiRequest } from './client';

export const getProjects = signal => apiRequest('/api/projects', { signal });
export const getProject = (id, signal) => apiRequest(`/api/projects/${id}`, { signal });
export const createProject = body => apiRequest('/api/projects', { method: 'POST', body });
export const updateProject = (id, body) => apiRequest(`/api/projects/${id}`, { method: 'PUT', body });
export const deleteProject = id => apiRequest(`/api/projects/${id}`, { method: 'DELETE' });

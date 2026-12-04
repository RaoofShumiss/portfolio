import { apiRequest } from './client';

export const getBlogs = signal => apiRequest('/api/blogs', { signal });
export const getBlog = (id, signal) => apiRequest(`/api/blogs/${id}`, { signal });
export const createBlog = body => apiRequest('/api/blogs', { method: 'POST', body });
export const updateBlog = (id, body) => apiRequest(`/api/blogs/${id}`, { method: 'PUT', body });
export const deleteBlog = id => apiRequest(`/api/blogs/${id}`, { method: 'DELETE' });

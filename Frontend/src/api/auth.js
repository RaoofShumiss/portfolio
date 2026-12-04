import { apiRequest } from './client';

export const register = body => apiRequest('/auth/register', { method: 'POST', body });
export const login = body => apiRequest('/auth/login', { method: 'POST', body });
export const getMe = () => apiRequest('/auth/me');
export const logout = () => apiRequest('/auth/logout', { method: 'POST' });

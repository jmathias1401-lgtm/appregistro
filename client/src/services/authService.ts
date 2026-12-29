import { apiClient, API_URL, setAuthHeader } from './api';
import type { LoginCreds, TokenResponse } from '../types';

export const authService = {
  async login(creds: LoginCreds): Promise<{ token: string; usuario: string }> {
    const payload = {
      usuario: creds.usuario.trim(),
      password: creds.password,
    };
    const res = await apiClient.post<TokenResponse>(`${API_URL}/auth/login`, payload);
    const token = res.data.access_token;
    setAuthHeader(token);
    return { token, usuario: payload.usuario };
  },

  async register(userData: {
    nombre: string;
    usuario: string;
    password: string;
  }): Promise<{ token: string; usuario: string }> {
    const payload = {
      nombreusuario: userData.usuario.trim(),
      clave: userData.password,
      fechacreacion: new Date().toISOString(),
    };
    const res = await apiClient.post<TokenResponse>(`${API_URL}/auth/register`, payload);
    const token = res.data.access_token;
    setAuthHeader(token);
    return { token, usuario: userData.usuario.trim() };
  },
};

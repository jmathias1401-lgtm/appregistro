import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AuthPage: React.FC = () => {
  const { login, register, loading, authNotice, clearAuthNotice } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ nombre: '', usuario: '', password: '' });
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (authNotice) clearAuthNotice();
    setAuthForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (authMode === 'login') {
        await login({ usuario: authForm.usuario, password: authForm.password });
      } else {
        await register({ nombre: authForm.nombre, usuario: authForm.usuario, password: authForm.password });
      }
    } catch {
      setError(authMode === 'login' ? 'Credenciales inválidas' : 'Error en el registro');
    }
  };

  const toggleMode = () => {
    setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
    setAuthForm({ nombre: '', usuario: '', password: '' });
    setError(null);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Mis Productos</h1>
      </header>

      <main className="container auth-page-shell" aria-hidden="true">
        <div className="empty-state">Inicia sesión para consultar tus productos.</div>
      </main>

      <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <form onSubmit={handleSubmit} className="product-form auth-dialog">
          <div className="card form-card">
            <div className="auth-dialog-header">
              <div>
                <span className="auth-kicker">Acceso seguro</span>
                <h2 id="auth-title">
                  {authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </h2>
              </div>
            </div>

            {authMode === 'register' && (
              <div className="form-group">
                <label>Nombre</label>
                <input
                  type="text"
                  name="nombre"
                  className="form-control"
                  placeholder="Tu nombre"
                  value={authForm.nombre}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Usuario</label>
              <input
                type="text"
                name="usuario"
                className="form-control"
                placeholder="usuario o correo"
                value={authForm.usuario}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="••••••••"
                value={authForm.password}
                onChange={handleChange}
                required
              />
            </div>

            {(error || authNotice) && (
              <div className="scanner-error" style={{ marginBottom: '12px' }}>
                {error || authNotice}
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn" disabled={loading}>
                {loading
                  ? 'Procesando...'
                  : authMode === 'login'
                  ? 'Ingresar'
                  : 'Registrarse'}
              </button>
            </div>

            <div className="form-group" style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={toggleMode}>
                {authMode === 'login' ? 'Crear una cuenta' : 'Ya tengo cuenta'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;

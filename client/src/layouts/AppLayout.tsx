import React from 'react';
import { ChevronLeft, LogOut, UserCircle, X, List, PlusCircle } from 'lucide-react';

interface AppLayoutProps {
  view: 'list' | 'create';
  isEditing?: boolean;
  sessionUser: string | null;
  onGoList: () => void;
  onGoCreate: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({
  view,
  isEditing = false,
  sessionUser,
  onGoList,
  onGoCreate,
  onLogout,
  children,
}) => {
  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        {view === 'create' && (
          <button
            className="icon-button"
            type="button"
            onClick={onGoList}
            aria-label="Volver al listado"
          >
            <ChevronLeft size={25} />
          </button>
        )}
        <h1>{view === 'list' ? 'Mis Productos' : isEditing ? 'Editar Producto' : 'Crear Producto'}</h1>

        <div className="session-controls">
          <span className="session-user" title={`Usuario: ${sessionUser || 'actual'}`}>
            <UserCircle size={19} />
            <span>{sessionUser || 'Usuario'}</span>
          </span>
          <button
            className="logout-button"
            type="button"
            onClick={onLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        {view === 'create' && (
          <button
            className="icon-button"
            type="button"
            onClick={onGoList}
            aria-label="Cerrar formulario"
          >
            <X size={22} />
          </button>
        )}
      </header>

      {/* ── Contenido ── */}
      <main className="container">{children}</main>

      {/* ── Navegación inferior ── */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${view === 'list' ? 'active' : ''}`}
          onClick={onGoList}
        >
          <List size={24} />
          <span>Listado</span>
        </button>
        <button
          className={`nav-item ${view === 'create' ? 'active' : ''}`}
          onClick={onGoCreate}
        >
          <PlusCircle size={24} />
          <span>Registrar</span>
        </button>
      </nav>
    </div>
  );
};

export default AppLayout;

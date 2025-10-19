import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar si hay un usuario autenticado
    const activeUser = localStorage.getItem('activeUser');
    if (activeUser) {
      setUser(JSON.parse(activeUser));
    }
  }, []);

  const handleLogin = () => {
    navigate('/login');
  };

  const handleRegister = () => {
    navigate('/register');
  };

  const handleLogout = () => {
    // Eliminar la sesión
    localStorage.removeItem('activeUser');
    setUser(null);
    // Redirigir a la página principal
    navigate('/');
  };

  return (
    <header className="navbar navbar-expand-lg navbar-dark bg-green mb-4">
      <div className="container">
        <a className="navbar-brand" href="/">Registro de Contacto</a>
        <div className="ms-auto">
          {user ? (
            <div className="user-info">
              <span className="user-email" title={user.email}>
                {user.email}
              </span>
              <button 
                className="btn btn-outline-light" 
                type="button"
                onClick={handleLogout}
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-light" 
                type="button"
                onClick={handleLogin}
              >
                Iniciar Sesión
              </button>
              <button 
                className="btn btn-light" 
                type="button"
                onClick={handleRegister}
              >
                Registrarse
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    // Si el usuario ya está autenticado, redirigir al formulario
    const activeUser = localStorage.getItem('activeUser');
    if (activeUser) {
      navigate('/form');
    }
  }, [navigate]);

  return (
    <>
      <Header />
      <div className="container mt-5">
        <div className="row justify-content-center text-center">
          <div className="col-md-8">
            <h1 className="display-4 mb-4">Bienvenido a nuestro sistema</h1>
            <p className="lead mb-4">
              Gestiona tus contactos de manera fácil y eficiente. Inicia sesión o regístrate para comenzar.
            </p>
            <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
              <button 
                className="btn btn-lg px-4 gap-3 home-btn-login" 
                onClick={() => navigate('/login')}
              >
                Iniciar Sesión
              </button>
              <button 
                className="btn btn-lg px-4 home-btn-register" 
                onClick={() => navigate('/register')}
              >
                Registrarse
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
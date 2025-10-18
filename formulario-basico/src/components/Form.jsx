import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Form.css';
import Header from './Header';
import Chatbot from './Chatbot';

function Form() {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    direccion: '',
    telefono: '',
    ciudad: '',
    genero: ''
  });

  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  // Verificar autenticación y cargar datos al iniciar
  useEffect(() => {
    const activeUser = localStorage.getItem('activeUser');
    if (!activeUser) {
      // Si no hay usuario autenticado, redirigir al login
      navigate('/login');
      return;
    }
    
    const user = JSON.parse(activeUser);
    setCurrentUser(user);
    fetchUsuarios(user.identificacion);
  }, [navigate]);

  const fetchUsuarios = async (user_id) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/usuarios/${user_id}`);
      console.log('Usuarios cargados:', response.data);
      setUsuarios(response.data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar usuarios:', err);
      setError('Error al cargar los usuarios');
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    // Remover la alerta después de 3 segundos
    setTimeout(() => setAlert(null), 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      showAlert('No hay usuario autenticado', 'danger');
      return;
    }
    
    try {
      // Incluir el userId del usuario autenticado
      const dataToSend = {
        ...formData,
        userId: currentUser.identificacion
      };
      
      await axios.post('http://localhost:3001/api/usuarios', dataToSend);
      console.log('Contacto guardado exitosamente');
      
      // Recargar la lista de contactos del usuario
      fetchUsuarios(currentUser.identificacion);
      
      // Limpiar el formulario
      setFormData({
        nombre: '',
        apellidos: '',
        direccion: '',
        telefono: '',
        ciudad: '',
        genero: ''
      });
      showAlert('Contacto guardado exitosamente', 'success');
      setError(null);
    } catch (err) {
      console.error('Error al guardar contacto:', err);
      showAlert('Error al guardar el contacto', 'danger');
      setError('Error al guardar el contacto');
    }
  };

  return (
    <>
      <Header />
      {currentUser && <Chatbot userId={currentUser.identificacion} />}
      <div className='container mt-4'>
        <h1>Formulario de Contacto</h1>
        
        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
            {alert.message}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setAlert(null)}
              aria-label="Close"
            ></button>
          </div>
        )}

        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-6">
            <label htmlFor="nombre" className="form-label">Nombre</label>
            <input 
              type="text" 
              className="form-control" 
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="apellidos" className="form-label">Apellidos</label>
            <input 
              type="text" 
              className="form-control" 
              id="apellidos"
              name="apellidos"
              value={formData.apellidos}
              onChange={handleChange}
            />
          </div>
          <div className="col-12">
            <label htmlFor="direccion" className="form-label">Direccion</label>
            <input 
              type="text" 
              className="form-control" 
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="1234 Main St" 
            />
          </div>
          <div className="col-12">
            <label htmlFor="telefono" className="form-label">Telefono</label>
            <input 
              type="text" 
              className="form-control" 
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="ciudad" className="form-label">Ciudad</label>
            <input 
              type="text" 
              className="form-control" 
              id="ciudad"
              name="ciudad"
              value={formData.ciudad}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <label htmlFor="genero" className="form-label">Genero</label>
            <select 
              id="genero" 
              className="form-select"
              name="genero"
              value={formData.genero}
              onChange={handleChange}
            >
              <option value="">Choose...</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
            </select>
          </div>
          <div id="liveAlertPlaceholder"></div>
            <button type="submit" className="btn btn-primary">Guardar</button>
        </form>

        <table className="table mt-4">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Nombre</th>
              <th scope="col">Apellidos</th>
              <th scope="col">Direccion</th>
              <th scope="col">Ciudad</th>              
              <th scope="col">Teléfono</th>
              <th scope='col'>Genero</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario, index) => (
              <tr key={index}>
                <th scope="row">{index + 1}</th>
                <td>{usuario.nombre}</td>
                <td>{usuario.apellidos}</td>
                <td>{usuario.direccion}</td>
                <td>{usuario.ciudad}</td>               
                <td>{usuario.telefono}</td>
                <td>{usuario.genero}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Form;
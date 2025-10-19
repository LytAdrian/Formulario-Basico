import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Form.css';
import Header from './Header';
import Chatbot from './Chatbot';
import PagosChart from './PagosChart';
import ExportPDF from './ExportPDF';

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
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [selectedContacto, setSelectedContacto] = useState(null);
  const [pagoData, setPagoData] = useState({
    monto: '',
    concepto: '',
    fecha: new Date().toISOString().split('T')[0]
  });
  const [pagosContacto, setPagosContacto] = useState([]);
  const [chartKey, setChartKey] = useState(0);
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

  const handleOpenPagoModal = async (contacto) => {
    setSelectedContacto(contacto);
    setShowPagoModal(true);
    // Cargar pagos del contacto
    try {
      const response = await axios.get(`http://localhost:3001/api/pagos/contacto/${contacto.id}`);
      setPagosContacto(response.data);
    } catch (err) {
      console.error('Error al cargar pagos:', err);
      setPagosContacto([]);
    }
  };

  const handleClosePagoModal = () => {
    setShowPagoModal(false);
    setSelectedContacto(null);
    setPagoData({
      monto: '',
      concepto: '',
      fecha: new Date().toISOString().split('T')[0]
    });
    setPagosContacto([]);
  };

  const handlePagoChange = (e) => {
    const { name, value } = e.target;
    setPagoData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitPago = async (e) => {
    e.preventDefault();
    
    if (!selectedContacto || !currentUser) {
      showAlert('Error: Datos incompletos', 'danger');
      return;
    }

    if (!pagoData.monto || parseFloat(pagoData.monto) <= 0) {
      showAlert('El monto debe ser mayor a 0', 'danger');
      return;
    }
    
    try {
      await axios.post('http://localhost:3001/api/pagos', {
        contactoId: selectedContacto.id,
        userId: currentUser.identificacion,
        monto: pagoData.monto,
        concepto: pagoData.concepto,
        fecha: pagoData.fecha
      });
      
      showAlert('Pago registrado exitosamente', 'success');
      
      // Recargar pagos del contacto
      const response = await axios.get(`http://localhost:3001/api/pagos/contacto/${selectedContacto.id}`);
      setPagosContacto(response.data);
      
      // Forzar recarga de la gráfica
      setChartKey(prev => prev + 1);
      
      // Limpiar formulario de pago
      setPagoData({
        monto: '',
        concepto: '',
        fecha: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      console.error('Error al registrar pago:', err);
      showAlert('Error al registrar el pago', 'danger');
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
            <button type="submit" className="btn btn-success">Guardar</button>
        </form>

        {/* Botón de exportación PDF */}
        <div className="d-flex justify-content-between align-items-center mt-4 mb-3">
          <h3>Lista de Contactos</h3>
          <ExportPDF userId={currentUser?.identificacion} />
        </div>

        <table className="table mt-2">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Nombre</th>
              <th scope="col">Apellidos</th>
              <th scope="col">Direccion</th>
              <th scope="col">Ciudad</th>              
              <th scope="col">Teléfono</th>
              <th scope='col'>Genero</th>
              <th scope='col'>Acciones</th>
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
                <td>
                  <button 
                    className="btn btn-sm btn-success"
                    onClick={() => handleOpenPagoModal(usuario)}
                    title="Registrar pago"
                  >
                    💰 Pago
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Gráfica de pagos */}
        <div className="mt-5">
          <PagosChart key={chartKey} userId={currentUser?.identificacion} />
        </div>
      </div>

      {/* Modal para registrar pagos */}
      {showPagoModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  💰 Registrar Pago - {selectedContacto?.nombre} {selectedContacto?.apellidos}
                </h5>
                <button type="button" className="btn-close" onClick={handleClosePagoModal}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmitPago}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="monto" className="form-label">Monto *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="monto"
                        name="monto"
                        value={pagoData.monto}
                        onChange={handlePagoChange}
                        step="0.01"
                        min="0.01"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="fecha" className="form-label">Fecha</label>
                      <input
                        type="date"
                        className="form-control"
                        id="fecha"
                        name="fecha"
                        value={pagoData.fecha}
                        onChange={handlePagoChange}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="concepto" className="form-label">Concepto</label>
                      <textarea
                        className="form-control"
                        id="concepto"
                        name="concepto"
                        value={pagoData.concepto}
                        onChange={handlePagoChange}
                        rows="2"
                        placeholder="Descripción del pago (opcional)"
                      />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-success">Registrar Pago</button>
                    </div>
                  </div>
                </form>

                {/* Historial de pagos */}
                <div className="mt-4">
                  <h6>📋 Historial de Pagos</h6>
                  {pagosContacto.length === 0 ? (
                    <p className="text-muted">No hay pagos registrados para este contacto.</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm table-striped">
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Monto</th>
                            <th>Concepto</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagosContacto.map((pago, idx) => (
                            <tr key={idx}>
                              <td>{new Date(pago.fecha).toLocaleDateString()}</td>
                              <td>${parseFloat(pago.monto).toFixed(2)}</td>
                              <td>{pago.concepto || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="table-info">
                            <td><strong>Total:</strong></td>
                            <td colSpan="2">
                              <strong>
                                ${pagosContacto.reduce((sum, p) => sum + parseFloat(p.monto), 0).toFixed(2)}
                              </strong>
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleClosePagoModal}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Form;
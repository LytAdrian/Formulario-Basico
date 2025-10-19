import React from 'react';
import './ReportePDF.css';

function ReportePDF({ pagos, usuario, nombreEmpresa, tituloDocumento, codigoReporte }) {
  const totalGeneral = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
  const fechaGeneracion = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="reporte-pdf-container">
      {/* ENCABEZADO */}
      <div className="pdf-header">
        <div className="pdf-header-left">
          <h1 className="pdf-empresa">{nombreEmpresa}</h1>
          <h2 className="pdf-titulo">{tituloDocumento}</h2>
        </div>
        <div className="pdf-header-right">
          <img 
            src={`${process.env.PUBLIC_URL}/logo.jpg`}
            alt="Logo" 
            className="pdf-logo"
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
      </div>

      {/* INFORMACIÓN DEL REPORTE */}
      <div className="pdf-info-bar">
        <div className="pdf-info-left">
          <span className="pdf-fecha-label">Fecha:</span> {fechaGeneracion}
        </div>
        <div className="pdf-info-right">
          <span className="pdf-codigo-label">Código:</span> <strong>{codigoReporte}</strong>
        </div>
      </div>

      <hr className="pdf-divider" />

      {/* DATOS DEL USUARIO */}
      <div className="pdf-section">
        <h3 className="pdf-section-title">Datos del Usuario</h3>
        <div className="pdf-usuario-grid">
          <div className="pdf-usuario-item">
            <span className="pdf-label">Nombre Completo:</span>
            <span className="pdf-value">{usuario?.Email || 'N/A'}</span>
          </div>
          <div className="pdf-usuario-item">
            <span className="pdf-label">Identificación:</span>
            <span className="pdf-value">{usuario?.Identificacion || 'N/A'}</span>
          </div>
          <div className="pdf-usuario-item">
            <span className="pdf-label">Email:</span>
            <span className="pdf-value">{usuario?.Email || 'N/A'}</span>
          </div>
          <div className="pdf-usuario-item">
            <span className="pdf-label">Ubicación:</span>
            <span className="pdf-value">Valledupar/Cesar</span>
          </div>
        </div>
      </div>

      {/* TABLA DE PAGOS */}
      <div className="pdf-section">
        <h3 className="pdf-section-title">Detalle de Pagos</h3>
        {pagos.length === 0 ? (
          <p className="pdf-no-data">No hay pagos registrados.</p>
        ) : (
          <>
            <table className="pdf-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Contacto</th>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Monto</th>
                </tr>
              </thead>
              <tbody>
                {pagos.map((pago, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'pdf-row-even' : 'pdf-row-odd'}>
                    <td>{index + 1}</td>
                    <td>{pago.nombre} {pago.apellidos}</td>
                    <td>{new Date(pago.fecha).toLocaleDateString('es-ES')}</td>
                    <td>{pago.concepto || 'N/A'}</td>
                    <td className="pdf-monto">${parseFloat(pago.monto).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="pdf-total-row">
                  <td colSpan="4" className="pdf-total-label">TOTAL</td>
                  <td className="pdf-total-monto">${totalGeneral.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </>
        )}
      </div>

      {/* FIRMA Y OBSERVACIONES */}
      <div className="pdf-section pdf-firma-section">
        <div className="pdf-firma-observaciones">
          <div className="pdf-observaciones">
            <h4>Observaciones:</h4>
            <div className="pdf-observaciones-box">
              {/* Espacio para observaciones */}
            </div>
          </div>
          <div className="pdf-firma">
            <h4>Firma:</h4>
            <div className="pdf-firma-box">
              {/* Espacio para firma */}
            </div>
            <div className="pdf-firma-line">_______________________</div>
            <div className="pdf-firma-nombre">Nombre y Firma</div>
          </div>
        </div>
      </div>

      {/* PIE DE PÁGINA */}
      <div className="pdf-footer">
        <div className="pdf-footer-content">
          <div className="pdf-footer-left">
            <p>Este documento es un reporte oficial generado por el Sistema de Gestión de Pagos</p>
            <p className="pdf-footer-small">Documento válido sin firma y sello según normativa vigente</p>
          </div>
          <div className="pdf-footer-right">
            <p className="pdf-page-number">Página 1</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportePDF;

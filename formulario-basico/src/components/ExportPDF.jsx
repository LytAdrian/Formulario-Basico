import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import ReportePDF from './ReportePDF';

function ExportPDF({ userId }) {
  const [loading, setLoading] = useState(false);
  const [pagos, setPagos] = useState([]);
  const [usuario, setUsuario] = useState(null);
  const [codigoReporte, setCodigoReporte] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const reportRef = useRef();

  // ⚙️ CONFIGURACIÓN - Modifica estos valores según tu empresa
  const NOMBRE_EMPRESA = 'Servicio Nacional de Aprendizaje SENA';
  const TITULO_DOCUMENTO = 'Reporte de Pagos Sena';

  const cargarDatos = async () => {
    try {
      // Cargar pagos
      const pagosResponse = await axios.get(`http://localhost:3001/api/pagos/usuario/${userId}`);
      setPagos(pagosResponse.data);

      // Cargar código de reporte y datos del usuario
      const reporteResponse = await axios.get(`http://localhost:3001/api/reporte/codigo/${userId}`);
      setCodigoReporte(reporteResponse.data.codigoReporte);
      setUsuario(reporteResponse.data.usuario);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos para el PDF');
    }
  };

  const handleExport = async () => {
    if (!userId) {
      alert('Error: No hay usuario autenticado');
      return;
    }

    setLoading(true);
    
    try {
      // Cargar datos
      await cargarDatos();
      
      // Mostrar preview y esperar a que se renderice
      setShowPreview(true);
      
      // Esperar a que el DOM se actualice
      setTimeout(async () => {
        await generarPDF();
        setShowPreview(false);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      alert('Error al generar el PDF. Por favor, intenta de nuevo.');
      setLoading(false);
      setShowPreview(false);
    }
  };

  const generarPDF = async () => {
    const element = reportRef.current;
    
    if (!element) {
      alert('Error: No se pudo generar el PDF');
      return;
    }

    try {
      // Capturar el elemento como imagen
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Crear PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Agregar primera página
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Agregar páginas adicionales si es necesario
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Descargar PDF
      const fileName = `reporte-pagos-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      alert('PDF generado exitosamente');
      
    } catch (error) {
      console.error('Error al generar PDF:', error);
      throw error;
    }
  };

  return (
    <>
      <button 
        className="btn btn-danger"
        onClick={handleExport}
        disabled={loading}
        title="Exportar a PDF"
      >
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Generando PDF...
          </>
        ) : (
          <>📄 Exportar PDF</>
        )}
      </button>

      {/* Preview oculto para generar el PDF */}
      {showPreview && (
        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <div ref={reportRef}>
            <ReportePDF 
              pagos={pagos}
              usuario={usuario}
              nombreEmpresa={NOMBRE_EMPRESA}
              tituloDocumento={TITULO_DOCUMENTO}
              codigoReporte={codigoReporte}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default ExportPDF;

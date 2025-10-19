import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Doughnut } from 'react-chartjs-2';
import axios from 'axios';

// Registrar los componentes de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

function PagosChart({ userId }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userId) {
      fetchEstadisticas();
    }
  }, [userId]);

  const fetchEstadisticas = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3001/api/pagos/estadisticas/${userId}`);
      const data = response.data;

      if (data.length === 0) {
        setChartData(null);
        setLoading(false);
        return;
      }

      // Generar colores dinámicos
      const colors = generateColors(data.length);

      // Preparar datos para la gráfica
      const chartConfig = {
        labels: data.map(item => item.contacto),
        datasets: [
          {
            label: 'Total de Pagos',
            data: data.map(item => parseFloat(item.total)),
            backgroundColor: colors.background,
            borderColor: colors.border,
            borderWidth: 2,
          },
        ],
      };

      setChartData(chartConfig);
      setError(null);
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
      setError('Error al cargar las estadísticas de pagos');
      setChartData(null);
    } finally {
      setLoading(false);
    }
  };

  // Generar colores aleatorios pero consistentes
  const generateColors = (count) => {
    const baseColors = [
      { bg: 'rgba(255, 99, 132, 0.7)', border: 'rgba(255, 99, 132, 1)' },
      { bg: 'rgba(54, 162, 235, 0.7)', border: 'rgba(54, 162, 235, 1)' },
      { bg: 'rgba(255, 206, 86, 0.7)', border: 'rgba(255, 206, 86, 1)' },
      { bg: 'rgba(75, 192, 192, 0.7)', border: 'rgba(75, 192, 192, 1)' },
      { bg: 'rgba(153, 102, 255, 0.7)', border: 'rgba(153, 102, 255, 1)' },
      { bg: 'rgba(255, 159, 64, 0.7)', border: 'rgba(255, 159, 64, 1)' },
      { bg: 'rgba(199, 199, 199, 0.7)', border: 'rgba(199, 199, 199, 1)' },
      { bg: 'rgba(83, 102, 255, 0.7)', border: 'rgba(83, 102, 255, 1)' },
      { bg: 'rgba(255, 99, 255, 0.7)', border: 'rgba(255, 99, 255, 1)' },
      { bg: 'rgba(99, 255, 132, 0.7)', border: 'rgba(99, 255, 132, 1)' },
    ];

    const background = [];
    const border = [];

    for (let i = 0; i < count; i++) {
      const color = baseColors[i % baseColors.length];
      background.push(color.bg);
      border.push(color.border);
    }

    return { background, border };
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 15,
          font: {
            size: 12,
          },
          generateLabels: (chart) => {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label, i) => {
                const value = data.datasets[0].data[i];
                return {
                  text: `${label}: $${value.toFixed(2)}`,
                  fillStyle: data.datasets[0].backgroundColor[i],
                  strokeStyle: data.datasets[0].borderColor[i],
                  lineWidth: 2,
                  hidden: false,
                  index: i,
                };
              });
            }
            return [];
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
          },
        },
      },
      datalabels: {
        color: '#fff',
        font: {
          weight: 'bold',
          size: 14,
        },
        formatter: (value, context) => {
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return percentage + '%';
        },
        display: function(context) {
          // Solo mostrar si el porcentaje es mayor a 5% para evitar sobreposición
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = ((context.dataset.data[context.dataIndex] / total) * 100);
          return percentage > 5;
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-2">Cargando estadísticas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-warning" role="alert">
        {error}
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className="alert alert-info" role="alert">
        📊 No hay pagos registrados aún. Registra pagos a tus contactos para ver las estadísticas.
      </div>
    );
  }

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-success text-white">
        <h5 className="mb-0">📊 Distribución de Pagos por Contacto</h5>
      </div>
      <div className="card-body">
        <div style={{ height: '400px', position: 'relative' }}>
          <Doughnut data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
}

export default PagosChart;

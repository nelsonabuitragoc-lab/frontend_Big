import { useState, useEffect } from 'react';
import { FileText, Download, Calendar, TrendingUp, BarChart } from 'lucide-react';
import { BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import Header from '../components/Header';
import Toast from '../components/Toast';
import apiService from '../services/api';

const Reports = () => {
  // Helper para convertir Date a formato YYYY-MM-DDTHH:mm en hora local
  const toLocalISOString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [periodType, setPeriodType] = useState('hourly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [period2Start, setPeriod2Start] = useState('');
  const [period2End, setPeriod2End] = useState('');
  const [comparisonReport, setComparisonReport] = useState(null);
  const [toast, setToast] = useState(null);

  // Inicializar fechas con valores del día actual (últimas 24 horas)
  useEffect(() => {
    const now = new Date();
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    setStartDate(toLocalISOString(start));
    setEndDate(toLocalISOString(now));
  }, []);

  const showToast = (message, type, details = null, duration = 7000) => {
    setToast({ message, type, details, duration });
  };

  const generateReport = async () => {
    // Validación 1: Fechas requeridas
    if (!startDate || !endDate) {
      showToast(
        'Fechas requeridas',
        'warning',
        {
          explanation: 'Debes seleccionar una fecha de inicio y una fecha de fin',
          suggestion: 'Usa los botones de periodo rápido o selecciona fechas manualmente'
        },
        5000
      );
      return;
    }

    // Validación 2: Fecha inicio no puede ser mayor o igual que fecha fin
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      showToast(
        'Rango de fechas inválido',
        'warning',
        {
          explanation: 'La fecha de inicio debe ser anterior a la fecha de fin',
          suggestion: `Inicio: ${start.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} - Fin: ${end.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}. Ajusta las fechas correctamente.`
        },
        6000
      );
      return;
    }

    // Validación 3: Advertir si el rango es muy grande
    const diffHours = (end - start) / (1000 * 60 * 60);
    if (diffHours > 720) { // más de 30 días
      showToast(
        'Rango muy amplio',
        'info',
        {
          explanation: `Has seleccionado un rango de ${Math.round(diffHours / 24)} días`,
          suggestion: 'Para reportes grandes, considera usar agrupación "Por Día" o "Por Mes" para mejor rendimiento'
        },
        4000
      );
    }

    setLoading(true);
    setReport(null); // Limpiar reporte anterior

    try {
      const data = await apiService.generateConsumptionReport(
        startDate,
        endDate,
        periodType
      );

      // Verificar si hay error en la respuesta
      if (data.error) {
        // Error del backend con detalles
        showToast(
          data.message || 'Error al generar el reporte',
          'error',
          data.details || null,
          8000
        );
      } else {
        setReport(data);
        showToast(
          '¡Reporte generado exitosamente!',
          'success',
          {
            explanation: `Se procesaron ${data.total_readings} lecturas`,
            suggestion: 'Puedes descargar el reporte en formato JSON o CSV'
          },
          4000
        );
      }
    } catch (error) {
      console.error('Error generando reporte:', error);

      // Intentar extraer detalles del error
      const errorData = error.response?.data;

      if (errorData) {
        showToast(
          errorData.message || 'Error al generar el reporte',
          'error',
          errorData.details || {
            explanation: error.message || 'Error desconocido',
            suggestion: 'Verifica tu conexión e intenta nuevamente'
          },
          8000
        );
      } else {
        showToast(
          'Error de conexión',
          'error',
          {
            explanation: 'No se pudo conectar con el servidor',
            suggestion: 'Verifica que el servidor esté ejecutándose en http://localhost:8000'
          },
          6000
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const generateComparison = async () => {
    // Validación 1: Todas las fechas requeridas
    if (!startDate || !endDate || !period2Start || !period2End) {
      showToast(
        'Fechas requeridas',
        'warning',
        {
          explanation: 'Debes completar las fechas de ambos periodos para la comparación',
          suggestion: 'Asegúrate de llenar Periodo 1 y Periodo 2 completamente'
        },
        5000
      );
      return;
    }

    // Validación 2: Fecha inicio < fecha fin para Periodo 1
    const p1Start = new Date(startDate);
    const p1End = new Date(endDate);

    if (p1Start >= p1End) {
      showToast(
        'Periodo 1 inválido',
        'warning',
        {
          explanation: 'En el Periodo 1, la fecha de inicio debe ser anterior a la fecha de fin',
          suggestion: `P1 Inicio: ${p1Start.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} - P1 Fin: ${p1End.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}`
        },
        6000
      );
      return;
    }

    // Validación 3: Fecha inicio < fecha fin para Periodo 2
    const p2Start = new Date(period2Start);
    const p2End = new Date(period2End);

    if (p2Start >= p2End) {
      showToast(
        'Periodo 2 inválido',
        'warning',
        {
          explanation: 'En el Periodo 2, la fecha de inicio debe ser anterior a la fecha de fin',
          suggestion: `P2 Inicio: ${p2Start.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} - P2 Fin: ${p2End.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}`
        },
        6000
      );
      return;
    }

    // Validación 4: Los periodos no deben solaparse
    if ((p1Start <= p2End && p1End >= p2Start) || (p2Start <= p1End && p2End >= p1Start)) {
      showToast(
        'Periodos solapados',
        'warning',
        {
          explanation: 'Los dos periodos se solapan en el tiempo. Para una comparación válida, deben ser rangos separados',
          suggestion: 'Ajusta las fechas para que un periodo termine antes de que comience el otro'
        },
        6000
      );
      return;
    }

    setLoading(true);
    setComparisonReport(null); // Limpiar comparación anterior

    try {
      const data = await apiService.generateComparativeReport(
        startDate,
        endDate,
        period2Start,
        period2End
      );

      // Verificar si hay error en la respuesta
      if (data.error) {
        showToast(
          data.message || 'Error al generar la comparación',
          'error',
          data.details || null,
          8000
        );
      } else {
        setComparisonReport(data);
        showToast(
          '¡Comparación generada exitosamente!',
          'success',
          {
            explanation: 'Se compararon los dos periodos correctamente',
            suggestion: 'Revisa las diferencias y conclusiones más abajo'
          },
          4000
        );
      }
    } catch (error) {
      console.error('Error generando comparación:', error);

      const errorData = error.response?.data;

      if (errorData) {
        showToast(
          errorData.message || 'Error al generar la comparación',
          'error',
          errorData.details || {
            explanation: error.message || 'Error desconocido',
            suggestion: 'Verifica los rangos de fechas e intenta nuevamente'
          },
          8000
        );
      } else {
        showToast(
          'Error de conexión',
          'error',
          {
            explanation: 'No se pudo conectar con el servidor',
            suggestion: 'Verifica que el servidor esté ejecutándose'
          },
          6000
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;

    const reportData = {
      titulo: 'Reporte de Consumo Eléctrico',
      periodo: `${startDate} a ${endDate}`,
      tipo_agregacion: periodType,
      estadisticas_generales: report.general_statistics,
      datos_agregados: report.aggregated_data,
      resumen: report.summary,
      generado_en: new Date().toLocaleString('es-ES')
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${startDate}_${endDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (!report || !report.aggregated_data) return;

    let csv = 'Periodo Inicio,Periodo Fin,Energia kWh,Costo,Potencia Promedio,Potencia Maxima,Anomalias,Lecturas\n';

    report.aggregated_data.forEach(item => {
      csv += `${item.period_start},${item.period_end},${item.total_energia_kwh},${item.total_costo},${item.avg_potencia},${item.max_potencia},${item.anomalies_count},${item.readings_count}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${startDate}_${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const setQuickPeriod = (type) => {
    const now = new Date();
    let start = new Date();

    switch(type) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        setStartDate(toLocalISOString(start));
        setEndDate(toLocalISOString(now));
        setPeriodType('hourly');
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        setStartDate(toLocalISOString(start));
        setEndDate(toLocalISOString(now));
        setPeriodType('daily');
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        setStartDate(toLocalISOString(start));
        setEndDate(toLocalISOString(now));
        setPeriodType('daily');
        break;
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Generador de Reportes"
        subtitle="Crea reportes personalizados de consumo eléctrico"
      />

      <div className="p-8 space-y-6">
        {/* Formulario de Generación */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Configuración del Reporte
          </h2>

          {/* Accesos rápidos */}
          <div className="mb-6">
            <p className="text-sm text-gray-400 mb-3">Periodos predefinidos:</p>
            <div className="flex gap-3">
              <button
                onClick={() => setQuickPeriod('today')}
                className="px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white hover:border-indigo-600 transition-colors"
              >
                Hoy
              </button>
              <button
                onClick={() => setQuickPeriod('week')}
                className="px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white hover:border-indigo-600 transition-colors"
              >
                Última Semana
              </button>
              <button
                onClick={() => setQuickPeriod('month')}
                className="px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white hover:border-indigo-600 transition-colors"
              >
                Último Mes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Modo de reporte */}
            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                <input
                  type="checkbox"
                  checked={compareMode}
                  onChange={(e) => setCompareMode(e.target.checked)}
                  className="rounded"
                />
                Modo comparación de periodos
              </label>
            </div>

            {/* Periodo 1 */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                {compareMode ? 'Periodo 1 - Fecha Inicio' : 'Fecha Inicio'}
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                {compareMode ? 'Periodo 1 - Fecha Fin' : 'Fecha Fin'}
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            {/* Periodo 2 (solo en modo comparación) */}
            {compareMode && (
              <>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Periodo 2 - Fecha Inicio</label>
                  <input
                    type="datetime-local"
                    value={period2Start}
                    onChange={(e) => setPeriod2Start(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Periodo 2 - Fecha Fin</label>
                  <input
                    type="datetime-local"
                    value={period2End}
                    onChange={(e) => setPeriod2End(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </>
            )}

            {!compareMode && (
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tipo de Agrupación</label>
                <select
                  value={periodType}
                  onChange={(e) => setPeriodType(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
                >
                  <option value="hourly">Por Hora</option>
                  <option value="daily">Por Día</option>
                  <option value="weekly">Por Semana</option>
                  <option value="monthly">Por Mes</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={compareMode ? generateComparison : generateReport}
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <BarChart className="w-5 h-5" />
              {loading ? 'Generando...' : (compareMode ? 'Comparar Periodos' : 'Generar Reporte')}
            </button>

            {report && !compareMode && (
              <>
                <button
                  onClick={downloadReport}
                  className="px-6 py-3 bg-dark-bg border border-dark-border hover:border-indigo-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Descargar JSON
                </button>
                <button
                  onClick={downloadCSV}
                  className="px-6 py-3 bg-dark-bg border border-dark-border hover:border-green-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Descargar CSV
                </button>
              </>
            )}
          </div>
        </div>

        {/* Resultado del Reporte */}
        {report && !compareMode && (
          <>
            {/* Estadísticas Generales */}
            <div className="grid grid-cols-4 gap-6">
              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <p className="text-sm text-gray-400 mb-1">Energía Total</p>
                <p className="text-2xl font-bold text-white">{report.general_statistics.total_energia_kwh.toFixed(3)} kWh</p>
                <p className="text-xs text-gray-500 mt-1">Costo: ${report.general_statistics.total_costo.toFixed(2)}</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <p className="text-sm text-gray-400 mb-1">Potencia Promedio</p>
                <p className="text-2xl font-bold text-white">{report.general_statistics.avg_potencia.toFixed(0)} W</p>
                <p className="text-xs text-gray-500 mt-1">Desv. Est: {report.general_statistics.std_potencia.toFixed(0)} W</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <p className="text-sm text-gray-400 mb-1">Pico Máximo</p>
                <p className="text-2xl font-bold text-red-500">{report.general_statistics.max_potencia.toFixed(0)} W</p>
                <p className="text-xs text-gray-500 mt-1">Mínimo: {report.general_statistics.min_potencia.toFixed(0)} W</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <p className="text-sm text-gray-400 mb-1">Anomalías</p>
                <p className="text-2xl font-bold text-yellow-500">{report.general_statistics.total_anomalies}</p>
                <p className="text-xs text-gray-500 mt-1">{report.general_statistics.anomaly_percentage.toFixed(1)}% del total</p>
              </div>
            </div>

            {/* Gráfico */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">Consumo por Periodo</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBar data={report.aggregated_data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="period_label" stroke="#6b7280" angle={-45} textAnchor="end" height={100} />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#141b2d', border: '1px solid #1f2937' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Bar dataKey="total_energia_kwh" name="Energía (kWh)" fill="#6366f1" />
                  <Bar dataKey="anomalies_count" name="Anomalías" fill="#ef4444" />
                </RechartsBar>
              </ResponsiveContainer>
            </div>

            {/* Resumen y Recomendaciones */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">📋 Resumen Ejecutivo</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-400 mb-3">Análisis del Periodo:</p>
                  <div className="space-y-2 text-sm text-gray-300">
                    <p>• Tendencia: <span className="font-semibold text-white">{report.summary.tendencia}</span></p>
                    <p>• Variación: <span className={`font-semibold ${report.summary.variacion_porcentual > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {report.summary.variacion_porcentual > 0 ? '+' : ''}{report.summary.variacion_porcentual.toFixed(1)}%
                    </span></p>
                    <p>• Eficiencia: <span className="font-semibold text-green-500">{report.summary.eficiencia_energetica}</span></p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-3">💡 Recomendaciones:</p>
                  <ul className="space-y-1 text-sm text-gray-300">
                    {report.summary.recomendaciones.map((rec, idx) => (
                      <li key={idx}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Resultado de Comparación */}
        {comparisonReport && compareMode && (
          <>
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Comparación de Periodos
              </h2>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="border border-dark-border rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-indigo-400 mb-3">📅 Periodo 1</h3>
                  <p className="text-xs text-gray-400 mb-3">{comparisonReport.periodo_1.inicio} - {comparisonReport.periodo_1.fin}</p>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-300">Energía: <span className="text-white font-bold">{comparisonReport.periodo_1.estadisticas.total_energia_kwh.toFixed(3)} kWh</span></p>
                    <p className="text-gray-300">Costo: <span className="text-white font-bold">${comparisonReport.periodo_1.estadisticas.total_costo.toFixed(2)}</span></p>
                    <p className="text-gray-300">Potencia Prom: <span className="text-white font-bold">{comparisonReport.periodo_1.estadisticas.avg_potencia.toFixed(0)} W</span></p>
                  </div>
                </div>

                <div className="border border-dark-border rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-green-400 mb-3">📅 Periodo 2</h3>
                  <p className="text-xs text-gray-400 mb-3">{comparisonReport.periodo_2.inicio} - {comparisonReport.periodo_2.fin}</p>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-300">Energía: <span className="text-white font-bold">{comparisonReport.periodo_2.estadisticas.total_energia_kwh.toFixed(3)} kWh</span></p>
                    <p className="text-gray-300">Costo: <span className="text-white font-bold">${comparisonReport.periodo_2.estadisticas.total_costo.toFixed(2)}</span></p>
                    <p className="text-gray-300">Potencia Prom: <span className="text-white font-bold">{comparisonReport.periodo_2.estadisticas.avg_potencia.toFixed(0)} W</span></p>
                  </div>
                </div>
              </div>

              <div className="bg-dark-bg rounded-lg p-6">
                <h4 className="text-lg font-bold text-white mb-4">📊 Diferencias</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <p className="text-gray-400 mb-1">Variación Energía</p>
                    <p className={`text-2xl font-bold ${comparisonReport.comparacion.variacion_energia_porcentaje > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {comparisonReport.comparacion.variacion_energia_porcentaje > 0 ? '+' : ''}
                      {comparisonReport.comparacion.variacion_energia_porcentaje.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 mb-1">Variación Costo</p>
                    <p className={`text-2xl font-bold ${comparisonReport.comparacion.variacion_costo > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      ${comparisonReport.comparacion.variacion_costo > 0 ? '+' : ''}
                      {comparisonReport.comparacion.variacion_costo.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 mb-1">Variación Anomalías</p>
                    <p className={`text-2xl font-bold ${comparisonReport.comparacion.variacion_anomalias > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {comparisonReport.comparacion.variacion_anomalias > 0 ? '+' : ''}
                      {comparisonReport.comparacion.variacion_anomalias}
                    </p>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-dark-card rounded-lg border-l-4 border-indigo-500">
                  <p className="text-white font-semibold">✨ Conclusión:</p>
                  <p className="text-gray-300 mt-2">{comparisonReport.conclusion}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          details={toast.details}
          duration={toast.duration}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Reports;

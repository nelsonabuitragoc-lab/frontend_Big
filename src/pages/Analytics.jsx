import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, AlertTriangle, Filter, ChevronDown, ChevronUp, Info, Lightbulb } from 'lucide-react';
import Header from '../components/Header';
import apiService from '../services/api';
import websocketService from '../services/websocket';

const Analytics = () => {
  const [weeklyData, setWeeklyData] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedAlerts, setExpandedAlerts] = useState({});
  const [timePeriod, setTimePeriod] = useState('7'); // 7, 14, 30 días
  const [logFilter, setLogFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [allLogs, setAllLogs] = useState([]); // Store all logs for filtering
  const alertsPerPage = 5;

  // Load weekly statistics - reloads when timePeriod changes
  useEffect(() => {
    const loadWeeklyData = async () => {
      try {
        const days = parseInt(timePeriod);
        const dailyStats = await apiService.getDailyStatistics(days);

        if (dailyStats && dailyStats.length > 0) {
          const formatted = dailyStats.map(stat => {
            const date = new Date(stat.day);
            const dayName = date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });

            return {
              day: dayName,
              avgPower: Math.round(stat.avg_potencia || 0),
              maxPeak: Math.round(stat.max_potencia || 0)
            };
          });

          setWeeklyData(formatted);
        }
      } catch (error) {
        console.error('Error loading weekly data:', error);
      }
    };

    loadWeeklyData();
  }, [timePeriod]); // Reload when time period changes

  // Load initial live logs and subscribe to WebSocket for real-time updates
  useEffect(() => {
    const loadInitialLogs = async () => {
      try {
        // Load ALL readings without limit for comprehensive search
        const readings = await apiService.getLatestReadings();

        if (readings && readings.length > 0) {
          const formatted = readings.reverse().map(reading => {
            const timestamp = new Date(reading.timestamp);

            return {
              time: timestamp.toLocaleTimeString('es-ES', { hour12: false }),
              voltage: `${reading.voltaje.toFixed(2)} V`,
              current: `${reading.corriente.toFixed(2)} A`,
              power: `${Math.round(reading.potencia)} W`,
              frequency: '60.02 Hz'
            };
          });

          setAllLogs(formatted); // Store all logs
          setLiveLogs(formatted.slice(0, 8)); // Display only last 8
        }
      } catch (error) {
        console.error('Error loading live logs:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialLogs();

    // Subscribe to WebSocket for real-time updates
    websocketService.connect();
    const unsubscribe = websocketService.subscribe((data) => {
      if (data.voltaje && data.corriente && data.potencia) {
        const newLog = {
          time: new Date().toLocaleTimeString('es-ES', { hour12: false }),
          voltage: `${data.voltaje.toFixed(2)} V`,
          current: `${data.corriente.toFixed(2)} A`,
          power: `${Math.round(data.potencia)} W`,
          frequency: '60.02 Hz'
        };

        setAllLogs(prev => {
          const updated = [newLog, ...prev];
          return updated.slice(0, 1000); // Keep last 1000 for search performance
        });

        setLiveLogs(prev => {
          const updated = [newLog, ...prev];
          return updated.slice(0, 8); // Display only last 8
        });
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Load alerts once on mount
  useEffect(() => {
    const loadAlerts = async () => {
      try {
        // Get all active alerts without limit
        const alertsData = await apiService.getAlerts(true);

        if (alertsData && alertsData.length > 0) {
          const formatted = alertsData.map(alert => ({
            type: alert.alert_type || 'Anomalía',
            message: alert.message || 'Anomalía detectada en sensor',
            time: new Date(alert.timestamp).toLocaleString('es-ES'),
            severity: alert.severity === 'high' || alert.severity === 'critical' ? 'critical' : 'info',
            why: alert.why || 'Información no disponible',
            what_it_means: alert.what_it_means || 'Información no disponible',
            recommendations: alert.recommendations || 'Información no disponible',
            id: alert.id
          }));

          // Store all alerts (pagination will handle display)
          setAlerts(formatted);
        }
      } catch (error) {
        console.error('Error loading alerts:', error);
      }
    };

    loadAlerts();
    // No polling - alerts are loaded once on mount
    // When user acknowledges an alert, we reload the list
  }, []);

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      await apiService.resolveAlert(alertId);
      // Reload all alerts
      const alertsData = await apiService.getAlerts(true);
      const formatted = alertsData.map(alert => ({
        type: alert.alert_type || 'Anomalía',
        message: alert.message || 'Anomalía detectada en sensor',
        time: new Date(alert.timestamp).toLocaleString('es-ES'),
        severity: alert.severity === 'high' || alert.severity === 'critical' ? 'critical' : 'info',
        why: alert.why || 'Información no disponible',
        what_it_means: alert.what_it_means || 'Información no disponible',
        recommendations: alert.recommendations || 'Información no disponible',
        id: alert.id
      }));
      // Store all alerts
      setAlerts(formatted);

      // Reset to first page if current page would be empty
      const newTotalPages = Math.ceil(formatted.length / alertsPerPage);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-card border border-dark-border rounded-lg p-3 shadow-lg">
          <p className="text-white text-sm font-semibold mb-2">{payload[0].payload.day}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value} W
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calculate stats from weekly data
  const weeklyAvg = weeklyData.length > 0
    ? (weeklyData.reduce((sum, d) => sum + d.avgPower, 0) / weeklyData.length / 1000).toFixed(1)
    : '0.0';

  const peakLoad = weeklyData.length > 0
    ? (Math.max(...weeklyData.map(d => d.maxPeak)) / 1000).toFixed(1)
    : '0.0';

  // Filter ALL logs based on search (not just visible 8)
  const allFilteredLogs = logFilter
    ? allLogs.filter(log => {
        const searchTerm = logFilter.toLowerCase();
        return (
          log.voltage.toLowerCase().includes(searchTerm) ||
          log.current.toLowerCase().includes(searchTerm) ||
          log.power.toLowerCase().includes(searchTerm) ||
          log.time.toLowerCase().includes(searchTerm)
        );
      })
    : [];

  const filteredLogs = logFilter
    ? allFilteredLogs.slice(0, 50) // Limit display to 50 for performance
    : liveLogs; // If no filter, show only last 8

  const totalFilteredCount = logFilter ? allFilteredLogs.length : allLogs.length;

  // Paginate alerts
  const indexOfLastAlert = currentPage * alertsPerPage;
  const indexOfFirstAlert = indexOfLastAlert - alertsPerPage;
  const currentAlerts = alerts.slice(indexOfFirstAlert, indexOfLastAlert);
  const totalPages = Math.ceil(alerts.length / alertsPerPage);

  // Progressive pagination - show 10 pages at a time
  const pagesPerGroup = 10;
  const currentGroup = Math.ceil(currentPage / pagesPerGroup);
  const startPage = (currentGroup - 1) * pagesPerGroup + 1;
  const endPage = Math.min(startPage + pagesPerGroup - 1, totalPages);
  const pageNumbers = [];
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex-1 overflow-auto">
      <Header title="Analíticas" subtitle="Análisis de datos y tendencias históricas" />

      <div className="p-8 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <p className="text-gray-400">Cargando datos analíticos...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-6">
              {/* Weekly Load Analysis */}
              <div className="col-span-2 bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Análisis de Carga
                  </h2>
                  <select
                    value={timePeriod}
                    onChange={(e) => setTimePeriod(e.target.value)}
                    className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="7">Últimos 7 días</option>
                    <option value="14">Últimos 14 días</option>
                    <option value="30">Últimos 30 días</option>
                  </select>
                </div>

                {weeklyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                      <XAxis dataKey="day" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip content={<CustomTooltip />} cursor={false} />
                      <Legend />
                      <Bar dataKey="avgPower" name="Potencia Promedio (W)" fill="#6366f1" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="maxPeak" name="Pico Máximo (W)" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <p className="text-gray-400">No hay datos disponibles</p>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-dark-border">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 uppercase mb-1">Promedio Semanal</p>
                    <p className="text-2xl font-bold text-white">{weeklyAvg} kW</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 uppercase mb-1">Carga Pico</p>
                    <p className="text-2xl font-bold text-red-500">{peakLoad} kW</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 uppercase mb-1">Eficiencia</p>
                    <p className="text-2xl font-bold text-green-500">94.2%</p>
                  </div>
                </div>
              </div>

              {/* Live Logs */}
              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-white">Registros en Vivo</h2>
                  <button>
                    <Filter className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Filtrar valores..."
                    value={logFilter}
                    onChange={(e) => setLogFilter(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-600 mb-4"
                  />

                  <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                    {filteredLogs.length > 0 ? (
                      filteredLogs.map((log, idx) => (
                      <div
                        key={idx}
                        className="bg-dark-bg border border-dark-border rounded-lg p-3 hover:border-indigo-600/50 transition-colors"
                      >
                        <p className="text-xs text-gray-500 mb-2">{log.time}</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <span className="text-yellow-500">{log.voltage}</span>
                          <span className="text-cyan-500">{log.current}</span>
                          <span className="text-green-500">{log.power}</span>
                          <span className="text-gray-400">{log.frequency}</span>
                        </div>
                      </div>
                      ))
                    ) : (
                      <div className="flex items-center justify-center h-32">
                        <p className="text-gray-400 text-sm">No se encontraron registros</p>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 mt-3 text-center">
                    {logFilter
                      ? totalFilteredCount > 50
                        ? `Mostrando primeros 50 de ${totalFilteredCount} resultados encontrados`
                        : `${totalFilteredCount} resultados encontrados de ${allLogs.length} registros totales`
                      : `Mostrando últimos ${liveLogs.length} registros (${allLogs.length} disponibles para búsqueda)`
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* System Alerts */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Alertas del Sistema
                </h2>
                <span className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-semibold">
                  {alerts.length} Activas
                </span>
              </div>

              {alerts.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {currentAlerts.map((alert, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border ${
                        alert.severity === 'critical'
                          ? 'bg-red-500/10 border-red-500/30'
                          : 'bg-blue-500/10 border-blue-500/30'
                      }`}
                    >
                      <div className="flex items-start justify-between p-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${
                            alert.severity === 'critical' ? 'bg-red-500/20' : 'bg-blue-500/20'
                          }`}>
                            <AlertTriangle className={`w-4 h-4 ${
                              alert.severity === 'critical' ? 'text-red-500' : 'text-blue-500'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-semibold text-sm">{alert.type}</p>
                            <p className="text-gray-400 text-xs mt-1">{alert.message}</p>
                            <p className="text-gray-500 text-xs mt-2">{alert.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setExpandedAlerts(prev => ({ ...prev, [alert.id]: !prev[alert.id] }))}
                            className="px-3 py-1 bg-dark-bg border border-dark-border rounded text-xs text-gray-400 hover:text-white hover:border-indigo-600 transition-colors flex items-center gap-1"
                          >
                            <Info className="w-3 h-3" />
                            Detalles
                            {expandedAlerts[alert.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          <button
                            onClick={() => handleAcknowledgeAlert(alert.id)}
                            className="px-3 py-1 bg-dark-bg border border-dark-border rounded text-xs text-gray-400 hover:text-white hover:border-indigo-600 transition-colors"
                          >
                            Confirmar
                          </button>
                        </div>
                      </div>

                      {/* Explicaciones detalladas expandibles */}
                      {expandedAlerts[alert.id] && (
                        <div className="px-4 pb-4 space-y-3 border-t border-dark-border pt-4 mt-2">
                          <div className="bg-dark-bg rounded-lg p-3">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                              <div>
                                <p className="text-yellow-500 font-semibold text-xs mb-1">¿POR QUÉ OCURRIÓ?</p>
                                <p className="text-gray-300 text-xs">{alert.why}</p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-dark-bg rounded-lg p-3">
                            <div className="flex items-start gap-2">
                              <Info className="w-4 h-4 text-blue-500 mt-0.5" />
                              <div>
                                <p className="text-blue-500 font-semibold text-xs mb-1">¿QUÉ SIGNIFICA?</p>
                                <p className="text-gray-300 text-xs">{alert.what_it_means}</p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-dark-bg rounded-lg p-3">
                            <div className="flex items-start gap-2">
                              <Lightbulb className="w-4 h-4 text-green-500 mt-0.5" />
                              <div>
                                <p className="text-green-500 font-semibold text-xs mb-1">RECOMENDACIONES</p>
                                <p className="text-gray-300 text-xs whitespace-pre-line">{alert.recommendations}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-dark-border">
                      <p className="text-xs text-gray-500">
                        Mostrando {indexOfFirstAlert + 1} a {Math.min(indexOfLastAlert, alerts.length)} de {alerts.length} alertas
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1 bg-dark-bg border border-dark-border rounded text-xs text-gray-400 hover:text-white hover:border-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ← Anterior
                        </button>

                        {/* First page if not in first group */}
                        {startPage > 1 && (
                          <>
                            <button
                              onClick={() => setCurrentPage(1)}
                              className="w-8 h-8 rounded text-xs bg-dark-bg border border-dark-border text-gray-400 hover:text-white hover:border-indigo-600 transition-colors"
                            >
                              1
                            </button>
                            {startPage > 2 && <span className="text-gray-500">...</span>}
                          </>
                        )}

                        {/* Page numbers in current group */}
                        <div className="flex items-center gap-1">
                          {pageNumbers.map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-8 h-8 rounded text-xs transition-colors ${
                                currentPage === pageNum
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-dark-bg border border-dark-border text-gray-400 hover:text-white hover:border-indigo-600'
                              }`}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>

                        {/* Last page if not in last group */}
                        {endPage < totalPages && (
                          <>
                            {endPage < totalPages - 1 && <span className="text-gray-500">...</span>}
                            <button
                              onClick={() => setCurrentPage(totalPages)}
                              className="w-8 h-8 rounded text-xs bg-dark-bg border border-dark-border text-gray-400 hover:text-white hover:border-indigo-600 transition-colors"
                            >
                              {totalPages}
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-1 bg-dark-bg border border-dark-border rounded text-xs text-gray-400 hover:text-white hover:border-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Siguiente →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-32">
                  <p className="text-gray-400">No hay alertas activas</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;

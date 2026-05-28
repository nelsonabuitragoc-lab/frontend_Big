import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Brain, TrendingUp, Zap, Calendar, Download } from 'lucide-react';
import Header from '../components/Header';
import apiService from '../services/api';

const Predictions = () => {
  const [predictions, setPredictions] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [validationData, setValidationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predictionSteps, setPredictionSteps] = useState(12); // 2 minutos (12 x 10s)
  const [modelInfo, setModelInfo] = useState(null);
  const [validationMetrics, setValidationMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState('future'); // 'future' o 'validation'

  useEffect(() => {
    loadPredictions();
    loadValidation();
  }, [predictionSteps]);

  const loadPredictions = async () => {
    setLoading(true);
    try {
      // Cargar datos históricos (misma cantidad que predicciones para balance visual)
      const historicalCount = predictionSteps;
      const historical = await apiService.getLatestReadings(historicalCount);

      let lastRealValue = null;

      if (historical && historical.length > 0) {
        const formattedHistorical = historical.reverse().map((reading, idx) => ({
          step: -historicalCount + idx,
          time: new Date(reading.timestamp).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          potencia: reading.potencia,
          type: 'real'
        }));

        setHistoricalData(formattedHistorical);
        lastRealValue = formattedHistorical[formattedHistorical.length - 1].potencia;
      }

      // Cargar predicciones
      const predictionsData = await apiService.getFuturePredictions(predictionSteps);

      if (predictionsData && predictionsData.predictions) {
        // Agregar punto de conexión (último valor real en step 0)
        const connectionPoint = lastRealValue !== null ? [{
          step: 0,
          time: 'Ahora',
          potencia: lastRealValue,
          lower: lastRealValue,
          upper: lastRealValue,
          type: 'prediccion'
        }] : [];

        const formattedPredictions = predictionsData.predictions.map((pred, idx) => ({
          step: idx + 1,
          time: `+${(idx + 1) * 10}s`,
          potencia: pred.predicted_potencia,
          lower: pred.confidence_interval_lower,
          upper: pred.confidence_interval_upper,
          type: 'prediccion'
        }));

        setPredictions([...connectionPoint, ...formattedPredictions]);
        setModelInfo(predictionsData.model_info);
      }
    } catch (error) {
      console.error('Error cargando predicciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadValidation = async () => {
    try {
      const validationResponse = await apiService.getPredictionValidation();

      if (validationResponse && validationResponse.validation_data) {
        const formattedValidation = validationResponse.validation_data.map((item, idx) => ({
          step: idx,
          time: new Date(item.timestamp).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }),
          predicted: item.predicted_potencia,
          real: item.real_potencia,
          error: item.error
        }));

        setValidationData(formattedValidation);
        setValidationMetrics(validationResponse.metrics);
      }
    } catch (error) {
      console.error('Error cargando validación:', error);
    }
  };

  const exportPredictions = () => {
    // Combinar datos históricos y predicciones
    const exportData = [
      ...historicalData.map(d => ({
        tipo: 'Histórico',
        tiempo: d.time,
        potencia: d.potencia.toFixed(2),
        limite_inferior: '',
        limite_superior: ''
      })),
      ...predictions.map(d => ({
        tipo: 'Predicción',
        tiempo: d.time,
        potencia: d.potencia.toFixed(2),
        limite_inferior: d.lower ? d.lower.toFixed(2) : '',
        limite_superior: d.upper ? d.upper.toFixed(2) : ''
      }))
    ];

    // Crear CSV con BOM para UTF-8
    const headers = ['Tipo', 'Tiempo', 'Potencia (W)', 'Límite Inferior (W)', 'Límite Superior (W)'];
    const csvContent = [
      headers.join(','),
      ...exportData.map(row =>
        `${row.tipo},${row.tiempo},${row.potencia},${row.limite_inferior},${row.limite_superior}`
      )
    ].join('\n');

    // Agregar BOM (Byte Order Mark) para UTF-8
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csvContent;

    // Crear archivo y descargar
    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `predicciones_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Combinar datos históricos y predicciones
  const chartData = [...historicalData, ...predictions];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-dark-card border border-dark-border rounded-lg p-3 shadow-lg">
          <p className={`text-sm font-semibold mb-1 ${data.type === 'prediccion' ? 'text-indigo-500' : 'text-white'}`}>
            {data.type === 'prediccion' ? '🔮 Predicción' : '📊 Real'}
          </p>
          <p className="text-white font-bold">{data.potencia?.toFixed(2)} W</p>
          {data.lower && data.upper && (
            <p className="text-xs text-gray-400 mt-1">
              Intervalo: {data.lower.toFixed(0)} - {data.upper.toFixed(0)} W
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">{data.time}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Predicciones con Machine Learning"
        subtitle="Predicción de consumo eléctrico futuro usando Gradient Boosting"
      />

      <div className="p-8 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <Brain className="w-16 h-16 text-indigo-500 mx-auto mb-4 animate-pulse" />
              <p className="text-gray-400">Generando predicciones con IA...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Información del Modelo */}
            <div className="grid grid-cols-4 gap-6">
              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-indigo-500/20">
                    <Brain className="w-5 h-5 text-indigo-500" />
                  </div>
                  <p className="text-sm text-gray-400">Algoritmo ML</p>
                </div>
                <p className="text-xl font-bold text-white">Gradient Boosting</p>
                <p className="text-xs text-gray-500 mt-1">200 estimadores</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-green-500/20">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-sm text-gray-400">Precisión</p>
                </div>
                <p className="text-xl font-bold text-white">
                  {modelInfo?.accuracy ? `${(modelInfo.accuracy * 100).toFixed(1)}%` : '0%'}
                </p>
                <p className="text-xs text-gray-500 mt-1">R² Score del modelo</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-yellow-500/20">
                    <Calendar className="w-5 h-5 text-yellow-500" />
                  </div>
                  <p className="text-sm text-gray-400">Horizonte</p>
                </div>
                <p className="text-xl font-bold text-white">{predictionSteps * 10}s</p>
                <p className="text-xs text-gray-500 mt-1">{predictionSteps} pasos futuros</p>
              </div>

              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-cyan-500/20">
                    <Zap className="w-5 h-5 text-cyan-500" />
                  </div>
                  <p className="text-sm text-gray-400">Próxima Predicción</p>
                </div>
                <p className="text-xl font-bold text-white">
                  {predictions[0]?.potencia.toFixed(0)} W
                </p>
                <p className="text-xs text-gray-500 mt-1">En 10 segundos</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('future')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      activeTab === 'future'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-dark-bg text-gray-400 hover:text-white'
                    }`}
                  >
                    Predicciones Futuras
                  </button>
                  <button
                    onClick={() => setActiveTab('validation')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      activeTab === 'validation'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-dark-bg text-gray-400 hover:text-white'
                    }`}
                  >
                    Validación del Modelo
                  </button>
                </div>
                {activeTab === 'future' && (
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-400">Pasos a predecir:</label>
                    <select
                      value={predictionSteps}
                      onChange={(e) => setPredictionSteps(Number(e.target.value))}
                      className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-600"
                    >
                      <option value={6}>1 minuto (6 pasos)</option>
                      <option value={12}>2 minutos (12 pasos)</option>
                      <option value={18}>3 minutos (18 pasos)</option>
                      <option value={30}>5 minutos (30 pasos)</option>
                      <option value={60}>10 minutos (60 pasos)</option>
                    </select>
                    <button
                      onClick={loadPredictions}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      <Brain className="w-4 h-4" />
                      Regenerar
                    </button>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-400">
                {activeTab === 'future'
                  ? 'Predicciones del consumo eléctrico futuro basadas en patrones históricos'
                  : 'Comparación entre predicciones del modelo y valores reales para evaluar precisión'
                }
              </p>
            </div>

            {/* Gráfico según tab activo */}
            {activeTab === 'future' ? (
              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Predicción de Consumo Futuro
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                      Línea amarilla: datos históricos | Línea magenta: predicciones futuras
                    </p>
                  </div>
                  <button
                    onClick={exportPredictions}
                    className="px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-gray-400 hover:text-white hover:border-indigo-600 transition-colors flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Exportar Predicciones
                  </button>
                </div>

              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis
                    dataKey="step"
                    stroke="#6b7280"
                    label={{ value: 'Pasos temporales (cada paso = 10s)', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    label={{ value: 'Potencia (W)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
                  />
                  <Tooltip content={<CustomTooltip />} />

                  {/* Línea vertical separando real de predicción */}
                  <ReferenceLine x={0} stroke="#ef4444" strokeDasharray="5 5" />

                  {/* Datos históricos - AMARILLO (mejor para daltonismo) */}
                  <Line
                    data={chartData.filter(d => d.type === 'real')}
                    type="monotone"
                    dataKey="potencia"
                    stroke="#ffd700"
                    strokeWidth={3}
                    dot={false}
                    name="Real"
                  />

                  {/* Predicciones - MAGENTA (mejor para daltonismo) */}
                  <Line
                    data={chartData.filter(d => d.type === 'prediccion')}
                    type="monotone"
                    dataKey="potencia"
                    stroke="#ff00ff"
                    strokeWidth={3}
                    dot={{ fill: '#ff00ff', r: 4 }}
                    name="Predicción"
                    strokeDasharray="5 5"
                  />

                  {/* Intervalo de confianza superior - MAGENTA CLARO */}
                  <Line
                    data={chartData.filter(d => d.type === 'prediccion')}
                    type="monotone"
                    dataKey="upper"
                    stroke="#ff88ff"
                    strokeWidth={1}
                    dot={false}
                    name="Límite Superior"
                    opacity={0.5}
                  />

                  {/* Intervalo de confianza inferior - MAGENTA CLARO */}
                  <Line
                    data={chartData.filter(d => d.type === 'prediccion')}
                    type="monotone"
                    dataKey="lower"
                    stroke="#ff88ff"
                    strokeWidth={1}
                    dot={false}
                    name="Límite Inferior"
                    opacity={0.5}
                  />
                </LineChart>
              </ResponsiveContainer>

              {/* Leyenda personalizada */}
              <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-1 bg-[#ffd700] rounded"></div>
                  <span className="text-gray-400 font-semibold">Datos Reales (Amarillo)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-1 bg-[#ff00ff] rounded" style={{backgroundImage: 'repeating-linear-gradient(90deg, #ff00ff 0px, #ff00ff 4px, transparent 4px, transparent 8px)'}}></div>
                  <span className="text-gray-400 font-semibold">Predicciones ML (Magenta)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-1 bg-[#ff88ff] rounded opacity-50"></div>
                  <span className="text-gray-400 font-semibold">Intervalo de Confianza</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1 h-5 bg-red-500" style={{backgroundImage: 'repeating-linear-gradient(0deg, #ef4444 0px, #ef4444 4px, transparent 4px, transparent 8px)'}}></div>
                  <span className="text-gray-400 font-semibold">Ahora</span>
                </div>
              </div>
            </div>
            ) : (
              /* Gráfico de Validación */
              <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Validación del Modelo: Predicciones vs Realidad
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                      Naranja: valores reales | Cian: predicciones del modelo | Comparación en tiempo pasado
                    </p>
                  </div>
                  {validationMetrics && (
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Error Promedio (MAE)</p>
                      <p className="text-2xl font-bold text-white">{validationMetrics.mae.toFixed(2)} W</p>
                      <p className="text-xs text-gray-500">{validationMetrics.mae_percentage.toFixed(2)}% del promedio</p>
                    </div>
                  )}
                </div>

                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={validationData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis
                      dataKey="step"
                      stroke="#6b7280"
                      label={{ value: 'Muestra', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
                    />
                    <YAxis
                      stroke="#6b7280"
                      label={{ value: 'Potencia (W)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        border: '1px solid #374151',
                        borderRadius: '0.5rem',
                        color: '#fff'
                      }}
                    />

                    {/* Valores reales - NARANJA (mejor para daltonismo) */}
                    <Line
                      type="monotone"
                      dataKey="real"
                      stroke="#ff6b35"
                      strokeWidth={3}
                      dot={{ fill: '#ff6b35', r: 4 }}
                      name="Real"
                    />

                    {/* Predicciones - CIAN (mejor para daltonismo) */}
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="#00d4ff"
                      strokeWidth={3}
                      dot={{ fill: '#00d4ff', r: 4 }}
                      name="Predicho"
                      strokeDasharray="5 5"
                    />
                  </LineChart>
                </ResponsiveContainer>

                {/* Leyenda y métricas */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#ff6b35] rounded"></div>
                      <span className="text-gray-400 font-semibold">Valores Reales (Naranja)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#00d4ff] rounded" style={{backgroundImage: 'repeating-linear-gradient(90deg, #00d4ff 0px, #00d4ff 4px, transparent 4px, transparent 8px)'}}></div>
                      <span className="text-gray-400 font-semibold">Predicciones ML (Cian)</span>
                    </div>
                  </div>
                  {validationMetrics && (
                    <div className="flex gap-6 text-sm">
                      <div>
                        <span className="text-gray-400">Muestras: </span>
                        <span className="text-white font-semibold">{validationMetrics.samples}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">R² Score: </span>
                        <span className="text-white font-semibold">
                          {(validationMetrics.model_accuracy * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Explicación */}
                <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                  <p className="text-sm text-indigo-400">
                    💡 <strong>¿Cómo leer este gráfico?</strong> Este gráfico muestra qué tan bien predice el modelo.
                    Cuanto más cerca estén las líneas verde y azul, mejor es el modelo.
                    Un error bajo (MAE) y un R² Score alto indican que el modelo es preciso.
                  </p>
                </div>
              </div>
            )}

            {/* Información técnica */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">ℹ️ Información del Modelo</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400 mb-2">🔧 Características del modelo:</p>
                  <ul className="text-gray-300 space-y-1 ml-4">
                    <li>• Algoritmo: Gradient Boosting Regressor</li>
                    <li>• Features temporales: hora_sin, hora_cos (cíclicas)</li>
                    <li>• Features lag: 1, 2, 3, 6, 12 pasos anteriores</li>
                    <li>• Rolling stats: media móvil 6, 12, 36 ventanas</li>
                    <li>• Normalización: StandardScaler</li>
                    <li>• Total de features: {modelInfo?.features_count || 27}</li>
                  </ul>
                </div>
                <div>
                  <p className="text-gray-400 mb-2">📊 Interpretación:</p>
                  <ul className="text-gray-300 space-y-1 ml-4">
                    <li>• El modelo aprende patrones de consumo históricos</li>
                    <li>• Considera ciclos horarios y tendencias</li>
                    <li>• Intervalo de confianza del 95%</li>
                    <li>• Re-entrenamiento recomendado cada 1000 lecturas</li>
                    <li>• Precisión actual: {modelInfo?.accuracy ? `${(modelInfo.accuracy * 100).toFixed(1)}%` : 'Cargando...'}</li>
                  </ul>
                  <button
                    onClick={async () => {
                      try {
                        const response = await fetch('http://localhost:8000/api/sensors/ml/retrain', { method: 'POST' });
                        const result = await response.json();
                        alert(`Modelo re-entrenado exitosamente. Nueva precisión: ${(result.model_accuracy * 100).toFixed(1)}%`);
                        loadPredictions();
                        loadValidation();
                      } catch (error) {
                        alert('Error al re-entrenar el modelo');
                      }
                    }}
                    className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
                  >
                    <Brain className="w-4 h-4" />
                    Re-entrenar Modelo
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Predictions;

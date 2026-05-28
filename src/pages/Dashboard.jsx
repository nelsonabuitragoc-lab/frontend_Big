import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Zap, Activity, Gauge, Radio } from 'lucide-react';
import Header from '../components/Header';
import MetricCard from '../components/MetricCard';
import apiService from '../services/api';
import websocketService from '../services/websocket';

const Dashboard = () => {
  const [currentMetrics, setCurrentMetrics] = useState({
    voltage: { value: 0, change: 0 },
    current: { value: 0, change: 0 },
    power: { value: 0, change: 0 },
    frequency: { value: 0, change: 0 }
  });

  const [voltageData, setVoltageData] = useState([]);
  const [currentData, setCurrentData] = useState([]);
  const [powerData, setPowerData] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [chartKey, setChartKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Helper function to safely calculate percentage change
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0 || !isFinite(previous) || !isFinite(current)) {
      return 0;
    }
    const change = ((current - previous) / Math.abs(previous)) * 100;
    return isFinite(change) ? change : 0;
  };

  // Load initial data ONLY ONCE on mount (no polling)
  useEffect(() => {

    const loadInitialData = async () => {
      try {
        // Get all readings without limit to preserve history
        const readings = await apiService.getLatestReadings();

        if (readings && readings.length > 0) {
          // Reverse to get chronological order (oldest to newest)
          const formattedData = readings.reverse().map(reading => {
            // Parse timestamp - backend sends local time without timezone
            const timestamp = new Date(reading.timestamp);
            return {
              time: timestamp.toLocaleTimeString('es-ES', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              }),
              voltage: reading.voltaje,
              current: reading.corriente,
              power: reading.potencia,
              timestamp: reading.timestamp
            };
          });

          // Keep last 100 points for display (to avoid performance issues)
          const displayLimit = 100;
          const dataToDisplay = formattedData.length > displayLimit
            ? formattedData.slice(-displayLimit)
            : formattedData;

          setVoltageData(dataToDisplay.map(d => ({ time: d.time, value: d.voltage })));
          setCurrentData(dataToDisplay.map(d => ({ time: d.time, value: d.current })));
          setPowerData(dataToDisplay.map(d => ({ time: d.time, value: d.power })));

          // Initialize metrics with the last reading
          if (formattedData.length > 0) {
            const lastReading = formattedData[formattedData.length - 1];
            const prevReading = formattedData.length > 1 ? formattedData[formattedData.length - 2] : lastReading;

            setCurrentMetrics({
              voltage: {
                value: lastReading.voltage.toFixed(2),
                change: calculateChange(lastReading.voltage, prevReading.voltage).toFixed(2)
              },
              current: {
                value: lastReading.current.toFixed(2),
                change: calculateChange(lastReading.current, prevReading.current).toFixed(2)
              },
              power: {
                value: lastReading.power.toFixed(2),
                change: calculateChange(lastReading.power, prevReading.power).toFixed(2)
              },
              frequency: {
                value: (60.0).toFixed(2),
                change: (0).toFixed(2)
              }
            });
          }

          console.log(`📊 Loaded ${formattedData.length} historical readings (showing last ${dataToDisplay.length})`);
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []); // Only run ONCE on mount

  // WebSocket connection for real-time updates
  useEffect(() => {
    websocketService.connect();

    const unsubscribe = websocketService.subscribe((data) => {
      console.log('📡 Received WebSocket data:', data);

      if (data.voltaje && data.corriente && data.potencia) {
        // Removed throttling for instant updates

        const newTime = new Date().toLocaleTimeString('es-ES', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });

        // Update metrics immediately (React 18 batches automatically)
        setCurrentMetrics(prev => {
          const prevVoltage = parseFloat(prev.voltage.value) || 0;
          const prevCurrent = parseFloat(prev.current.value) || 0;
          const prevPower = parseFloat(prev.power.value) || 0;

          return {
            voltage: {
              value: data.voltaje.toFixed(2),
              change: calculateChange(data.voltaje, prevVoltage).toFixed(2)
            },
            current: {
              value: data.corriente.toFixed(2),
              change: calculateChange(data.corriente, prevCurrent).toFixed(2)
            },
            power: {
              value: data.potencia.toFixed(2),
              change: calculateChange(data.potencia, prevPower).toFixed(2)
            },
            frequency: {
              value: (60.0).toFixed(2),
              change: (0).toFixed(2)
            }
          };
        });

        // Update charts (keep last 100 points to maintain history)
        const displayLimit = 100;
        const newVoltagePoint = { time: newTime, value: data.voltaje };
        const newCurrentPoint = { time: newTime, value: data.corriente };
        const newPowerPoint = { time: newTime, value: data.potencia };

        setVoltageData(prev => {
          const updated = [...prev, newVoltagePoint];
          return updated.length > displayLimit ? updated.slice(-displayLimit) : updated;
        });

        setCurrentData(prev => {
          const updated = [...prev, newCurrentPoint];
          return updated.length > displayLimit ? updated.slice(-displayLimit) : updated;
        });

        setPowerData(prev => {
          const updated = [...prev, newPowerPoint];
          return updated.length > displayLimit ? updated.slice(-displayLimit) : updated;
        });

        // Force chart re-render
        setChartKey(prev => prev + 1);
        setIsConnected(true);
      }
    });

    // Check connection status
    const statusInterval = setInterval(() => {
      const status = websocketService.getConnectionStatus();
      setIsConnected(status === 'connected');
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(statusInterval);
      websocketService.disconnect();
    };
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-card border border-dark-border rounded-lg p-3 shadow-lg">
          <p className="text-white font-semibold">{payload[0].value.toFixed(2)}</p>
          <p className="text-gray-400 text-xs">{payload[0].payload.time}</p>
        </div>
      );
    }
    return null;
  };

  const MetricCardSkeleton = () => (
    <div className="bg-dark-card border border-dark-border rounded-xl p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-3 bg-gray-700 rounded w-20"></div>
        <div className="w-10 h-10 bg-gray-700 rounded-lg"></div>
      </div>
      <div className="h-8 bg-gray-700 rounded w-24 mb-2"></div>
      <div className="h-3 bg-gray-700 rounded w-16"></div>
    </div>
  );

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Monitor Eléctrico"
        subtitle={
          <div className="flex items-center gap-2">
            <span>Estado del Sistema:</span>
            <span className={`inline-flex items-center gap-1 ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
              {isConnected ? 'En Línea / Transmitiendo' : 'Desconectado'}
            </span>
          </div>
        }
      />

      <div className="p-8 space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-4 gap-6">
          {isLoading ? (
            <>
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
            </>
          ) : (
            <>
              <MetricCard
                title="VOLTAJE"
                value={currentMetrics.voltage.value}
                unit="V"
                change={parseFloat(currentMetrics.voltage.change)}
                icon={Zap}
                iconColor="bg-yellow-500/20 text-yellow-500"
              />
              <MetricCard
                title="CORRIENTE"
                value={currentMetrics.current.value}
                unit="A"
                change={parseFloat(currentMetrics.current.change)}
                icon={Activity}
                iconColor="bg-cyan-500/20 text-cyan-500"
              />
              <MetricCard
                title="POTENCIA ACTIVA"
                value={currentMetrics.power.value}
                unit="W"
                change={parseFloat(currentMetrics.power.change)}
                icon={Gauge}
                iconColor="bg-green-500/20 text-green-500"
              />
              <MetricCard
                title="FRECUENCIA"
                value={currentMetrics.frequency.value}
                unit="Hz"
                change={parseFloat(currentMetrics.frequency.change)}
                icon={Radio}
                iconColor="bg-blue-500/20 text-blue-500"
              />
            </>
          )}
        </div>

        {/* Real-time Charts */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Métricas en Tiempo Real
            </h2>
            <div className="flex items-center gap-2">
              <span className={`text-xs ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
                {isConnected ? '🟢 Datos en Vivo' : '🔴 Sin Conexión'}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mb-3"></div>
                <p className="text-gray-400">Cargando datos históricos...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {/* Voltage Chart */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <h3 className="text-sm font-semibold text-white">Voltaje (V)</h3>
                </div>
                <ResponsiveContainer width="100%" height={200} key={`voltage-${chartKey}`}>
                  <LineChart data={voltageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis
                      dataKey="time"
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(value) => value.split(':').slice(1).join(':')}
                    />
                    <YAxis
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#eab308"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Current Chart */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-cyan-500" />
                  <h3 className="text-sm font-semibold text-white">Corriente (A)</h3>
                </div>
                <ResponsiveContainer width="100%" height={200} key={`current-${chartKey}`}>
                  <AreaChart data={currentData}>
                    <defs>
                      <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis
                      dataKey="time"
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(value) => value.split(':').slice(1).join(':')}
                    />
                    <YAxis
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      fill="url(#colorCurrent)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Power Chart */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Gauge className="w-4 h-4 text-green-500" />
                  <h3 className="text-sm font-semibold text-white">Potencia (W)</h3>
                </div>
                <ResponsiveContainer width="100%" height={200} key={`power-${chartKey}`}>
                  <LineChart data={powerData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis
                      dataKey="time"
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(value) => value.split(':').slice(1).join(':')}
                    />
                    <YAxis
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="stepAfter"
                      dataKey="value"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import { LayoutDashboard, BarChart3, Server, FileText, Brain } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Inicio', path: '/' },
    { icon: BarChart3, label: 'Analíticas', path: '/analytics' },
    { icon: Brain, label: 'Predicciones', path: '/predictions' },
    { icon: FileText, label: 'Reportes', path: '/reports' },
  ];

  const sensors = [
    { name: 'Sensor Principal', location: 'Monitoreo en Tiempo Real', status: 'online' },
  ];

  return (
    <div className="w-60 bg-dark-card border-r border-dark-border h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-dark-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Server className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">VoltGuard</span>
        </div>
      </div>

      {/* Menu */}
      <div className="p-4">
        <p className="text-xs text-gray-500 uppercase mb-3">MENÚ</p>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-400 hover:bg-dark-hover hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sensors */}
      <div className="px-4 py-2 flex-1 overflow-auto">
        <p className="text-xs text-gray-500 uppercase mb-3">SENSORES</p>
        <div className="space-y-2">
          {sensors.map((sensor, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-dark-hover cursor-pointer transition-colors"
            >
              <Server className="w-4 h-4 text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{sensor.name}</p>
                <p className="text-xs text-gray-500 truncate">{sensor.location}</p>
              </div>
              <div
                className={`w-2 h-2 rounded-full ${
                  sensor.status === 'online'
                    ? 'bg-green-500'
                    : sensor.status === 'warning'
                    ? 'bg-yellow-500'
                    : 'bg-gray-500'
                }`}
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Sidebar;

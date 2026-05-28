import { Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

const Header = ({ title, subtitle }) => {
  const [lastSync, setLastSync] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLastSync(new Date());
    }, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  return (
    <div className="bg-dark-card border-b border-dark-border px-8 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <div className="text-sm text-gray-400 mt-1">{subtitle}</div>
        </div>

        <div className="flex items-center gap-2">
          {/* Last Sync */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-4 h-4" />
            <div>
              <p className="uppercase">ÚLTIMA SINCRONIZACIÓN</p>
              <p className="text-white font-mono">{formatTime(lastSync)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;

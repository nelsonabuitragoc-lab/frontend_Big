import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ title, value, unit, change, icon: Icon, iconColor }) => {
  const isPositive = change > 0;

  return (
    <div className="bg-dark-card border border-dark-border rounded-xl p-6 hover:border-indigo-600/50 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-400 uppercase tracking-wide">{title}</p>
        </div>
        <div className={`p-2 rounded-lg ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-white">{value}</span>
          <span className="text-lg text-gray-400">{unit}</span>
        </div>

        <div className="flex items-center gap-1 text-xs">
          {isPositive ? (
            <TrendingUp className="w-3 h-3 text-green-500" />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-500" />
          )}
          <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
            {Math.abs(change)}%
          </span>
          <span className="text-gray-500">vs lectura anterior</span>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;

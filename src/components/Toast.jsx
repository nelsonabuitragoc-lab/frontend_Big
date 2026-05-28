import { useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const Toast = ({ message, type = 'info', details = null, onClose, duration = 5000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const typeConfig = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-500',
      borderColor: 'border-green-600',
      textColor: 'text-green-100',
      iconColor: 'text-green-100'
    },
    error: {
      icon: AlertCircle,
      bgColor: 'bg-red-500',
      borderColor: 'border-red-600',
      textColor: 'text-red-100',
      iconColor: 'text-red-100'
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-500',
      borderColor: 'border-yellow-600',
      textColor: 'text-yellow-100',
      iconColor: 'text-yellow-100'
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-500',
      borderColor: 'border-blue-600',
      textColor: 'text-blue-100',
      iconColor: 'text-blue-100'
    }
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right max-w-md">
      <div className={`${config.bgColor} ${config.borderColor} border-l-4 rounded-lg shadow-2xl overflow-hidden backdrop-blur-sm bg-opacity-95`}>
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className={`flex-shrink-0 ${config.iconColor}`}>
              <Icon className="w-6 h-6" />
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold ${config.textColor}`}>
                {message}
              </p>

              {details && (
                <div className="mt-2 space-y-1">
                  {details.explanation && (
                    <p className={`text-xs ${config.textColor} opacity-90`}>
                      {details.explanation}
                    </p>
                  )}

                  {details.suggestion && (
                    <p className={`text-xs ${config.textColor} opacity-80 italic mt-1`}>
                      💡 {details.suggestion}
                    </p>
                  )}

                  {details.first_reading_date && details.last_reading_date && (
                    <p className={`text-xs ${config.textColor} opacity-75 mt-2`}>
                      📅 Datos disponibles: {new Date(details.first_reading_date).toLocaleString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })} - {new Date(details.last_reading_date).toLocaleString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  )}

                  {details.total_readings_for_sensor !== undefined && (
                    <p className={`text-xs ${config.textColor} opacity-75`}>
                      📊 Total lecturas del sensor: {details.total_readings_for_sensor}
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className={`flex-shrink-0 ${config.textColor} hover:opacity-80 transition-opacity`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {duration > 0 && (
          <div className="h-1 bg-black bg-opacity-20">
            <div
              className="h-full bg-white bg-opacity-40 animate-shrink-width"
              style={{ animationDuration: `${duration}ms` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Toast;

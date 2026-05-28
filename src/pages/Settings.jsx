import Header from '../components/Header';
import { Settings as SettingsIcon } from 'lucide-react';

const Settings = () => {
  return (
    <div className="flex-1 overflow-auto">
      <Header title="Configuración" subtitle="Configure sus preferencias de monitoreo" />

      <div className="p-8">
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <SettingsIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Página de configuración próximamente...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

import { useEffect, useState } from 'react';
import riskApi from '../services/riskApi';

export default function MLStatusBadge() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    riskApi.getHealth()
      .then(data => setStatus(data.ml_service?.models_ready ? 'ready' : 'loading'))
      .catch(() => setStatus('offline'));
  }, []);

  const configs = {
    checking: { color: 'bg-yellow-500', label: 'ML: Checking...' },
    ready:    { color: 'bg-green-500',  label: 'ML: Ready' },
    loading:  { color: 'bg-yellow-500', label: 'ML: Training...' },
    offline:  { color: 'bg-red-500',    label: 'ML: Offline' },
  };

  const { color, label } = configs[status] || configs.checking;

  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-gray-800 text-sm">
      <span className={`w-2 h-2 rounded-full ${color} animate-pulse`} />
      <span className="text-gray-300">{label}</span>
    </div>
  );
}
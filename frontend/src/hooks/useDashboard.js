import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardAPI, alertsAPI, riskAPI } from '../services/api';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => dashboardAPI.stats().then(r => r.data),
    refetchInterval: 30000,
    staleTime: 10000,
    retry: 1,
  });
}

export function useAlerts(params = {}) {
  return useQuery({
    queryKey: ['alerts', params],
    queryFn:  () => alertsAPI.list(params).then(r => r.data),
    refetchInterval: 15000,
    retry: 1,
  });
}

export function useResolveAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => alertsAPI.resolve(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alerts'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useScoreAll() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => riskAPI.scoreAll().then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

export function useScoreCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => riskAPI.scoreCustomer(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}
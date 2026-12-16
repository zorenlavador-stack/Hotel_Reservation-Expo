import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, errorMessage } from './api';
import { Reservation } from './types';

// Finds one reservation in the signed-in user's list (uses your existing GET /reservations).
export function useReservation(id: string) {
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: Reservation[] }>('/reservations');
      setReservation(res.data.find((r) => String(r.id) === id) ?? null);
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return { reservation, loading, error, reload: load };
}

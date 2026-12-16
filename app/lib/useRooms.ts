import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from './api';
import { Room } from './types';

// Loads rooms from Laravel. Waits 400 ms after typing and ignores older answers.
export function useRooms(search = '', roomType = '') {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (roomType) params.append('type', roomType);
    const query = params.toString();

    try {
      const res = await api<{ data: Room[] }>('/rooms' + (query ? `?${query}` : ''));
      if (id === requestId.current) setRooms(res.data);
    } catch (e) {
      if (id === requestId.current) setError(errorMessage(e));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [search, roomType]);

  useEffect(() => {
    const timer = setTimeout(load, search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  return { rooms, loading, error, reload: load };
}

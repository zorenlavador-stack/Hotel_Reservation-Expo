import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

const TOKEN_KEY = 'auth_token';

export const tokenStore = {
  get: () => AsyncStorage.getItem(TOKEN_KEY),
  set: (token: string) => AsyncStorage.setItem(TOKEN_KEY, token),
  clear: () => AsyncStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]> | null;

  constructor(message: string, status: number, errors: Record<string, string[]> | null = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

type Options = {
  method?: 'GET' | 'POST';
  body?: unknown;
  idempotencyKey?: string; // used later for reservations and payments
};

export async function api<T = any>(path: string, options: Options = {}): Promise<T> {
  const token = await tokenStore.get();

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is Laravel running?', 0);
  }

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(json?.message ?? 'Something went wrong.', response.status, json?.errors ?? null);
  }

  return json;
}

// Turns any error into a short message for the screen
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    const first = e.errors ? Object.values(e.errors).flat()[0] : null;
    return typeof first === 'string' ? first : e.message;
  }
  return 'Something went wrong.';
}
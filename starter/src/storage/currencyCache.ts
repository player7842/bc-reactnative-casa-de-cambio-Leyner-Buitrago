import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { Currency } from '../types';

const CACHE_KEY = 'casa-de-cambio.currencies.v1';

const currencyListSchema = z.array(z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  country: z.string(),
  imageUri: z.string(),
  buyRate: z.number(),
  sellRate: z.number(),
  trend: z.enum(['sube', 'baja', 'estable']),
}));

export function writeCurrencyCache(list: Currency[]): Promise<void> {
  return AsyncStorage.setItem(CACHE_KEY, JSON.stringify(list));
}

export async function readCurrencyCache(): Promise<Currency[] | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw === null) return null;
    const decoded: unknown = JSON.parse(raw);
    const result = currencyListSchema.safeParse(decoded);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

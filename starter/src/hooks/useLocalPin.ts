import { useCallback, useEffect, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'casa-de-cambio.local-pin';
export const PIN_LENGTH = 4;

export function useLocalPin() {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [isBusy, setIsBusy] = useState(true);
  const [hasError, setHasError] = useState(false);
  const inProgress = useRef(false);

  const runOperation = useCallback(async (operation: () => Promise<boolean>): Promise<boolean> => {
    if (inProgress.current) return false;
    inProgress.current = true;
    setIsBusy(true);
    setHasError(false);
    try {
      setHasPin(await operation());
      return true;
    } catch {
      setHasError(true);
      return false;
    } finally {
      inProgress.current = false;
      setIsBusy(false);
    }
  }, []);

  const checkPin = useCallback(() => runOperation(async () => {
    return (await SecureStore.getItemAsync(PIN_KEY)) !== null;
  }), [runOperation]);

  useEffect(() => {
    void checkPin();
  }, [checkPin]);

  function savePin(pin: string): Promise<boolean> {
    if (pin.length !== PIN_LENGTH || /\D/.test(pin)) return Promise.resolve(false);
    return runOperation(async () => {
      await SecureStore.setItemAsync(PIN_KEY, pin);
      return true;
    });
  }

  function deletePin(): Promise<boolean> {
    return runOperation(async () => {
      await SecureStore.deleteItemAsync(PIN_KEY);
      return false;
    });
  }

  return { hasPin, isBusy, hasError, checkPin, savePin, deletePin };
}

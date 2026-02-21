import { useMemo } from 'react';

export const useSandbox = () => {
  const isSandbox = useMemo(() => {
    const v = import.meta.env.VITE_SANDBOX;
    if (typeof v === 'string') return v.toLowerCase() === 'true';
    if (typeof v === 'boolean') return v;
    return false;
  }, []);
  return { isSandbox };
};
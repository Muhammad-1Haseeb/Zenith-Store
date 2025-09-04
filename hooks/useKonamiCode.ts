import { useState, useEffect, useCallback } from 'react';

const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 
  'b', 'a'
];

export const useKonamiCode = () => {
  const [isDevModeActive, setDevModeActive] = useState(false);
  const [keySequence, setKeySequence] = useState<string[]>([]);

  const onKeyDown = useCallback((event: KeyboardEvent) => {
    if (isDevModeActive) return; // Don't listen if already active
    
    const newSequence = [...keySequence, event.key];
    
    // Check if the current sequence matches the start of the Konami code
    if (KONAMI_CODE.slice(0, newSequence.length).join('') === newSequence.join('')) {
      if (newSequence.length === KONAMI_CODE.length) {
        setDevModeActive(true);
        setKeySequence([]);
      } else {
        setKeySequence(newSequence);
      }
    } else {
      // Reset if the sequence is broken
      setKeySequence([event.key]);
    }
  }, [keySequence, isDevModeActive]);

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onKeyDown]);
  
  return { isDevModeActive, setDevModeActive };
};


export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

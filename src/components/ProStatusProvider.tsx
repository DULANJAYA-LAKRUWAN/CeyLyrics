'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface ProStatusContextValue {
  loaded: boolean;
  isPro: boolean;
  plan?: string;
  refresh: () => Promise<void>;
}

const ProStatusContext = createContext<ProStatusContextValue | null>(null);

export function ProStatusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ loaded: boolean; isPro: boolean; plan?: string }>({
    loaded: false,
    isPro: false,
  });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/pro/status');
      if (!res.ok) {
        setState({ loaded: true, isPro: false });
        return;
      }
      const data = await res.json();
      setState({
        loaded: true,
        isPro: Boolean(data?.isPro),
        plan: data?.session?.plan,
      });
    } catch {
      setState({ loaded: true, isPro: false });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ProStatusContext.Provider value={{ ...state, refresh }}>
      {children}
    </ProStatusContext.Provider>
  );
}

export function useProStatusContext(): ProStatusContextValue | null {
  return useContext(ProStatusContext);
}

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { ApiError } from '@/api/client';
import { fetchState, setupTablet } from '@/api/endpoints';
import type { TabletState } from '@/api/types';

import { deleteToken, readToken, saveToken } from './token';

const REFRESH_MS = 30_000;
const KEEP_AWAKE_TAG = 'tablet';

export type Notice = { kind: 'success' | 'error' | 'info'; text: string };

type Tablet = {
  status: 'loading' | 'setup' | 'ready';
  /** The teacher's schedule. Null until the first answer arrives. */
  data: TabletState | null;
  /** Add to Date.now() to get the server's time. */
  clockOffset: number;
  connected: boolean;
  notice: Notice | null;
  showNotice: (notice: Notice | null) => void;
  getToken: () => string | null;
  refresh: () => Promise<void>;
  /** Sets up or changes the teacher. Throws when the server refuses or cannot be reached. */
  setup: (code: string) => Promise<void>;
  /** True when the error means the tablet was disconnected, which is then handled here. */
  handleRemoved: (error: unknown) => boolean;
};

const TabletContext = createContext<Tablet | null>(null);

export function useTablet() {
  const tablet = use(TabletContext);
  if (!tablet) throw new Error('useTablet needs a TabletProvider');
  return tablet;
}

export function TabletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Tablet['status']>('loading');
  const [data, setData] = useState<TabletState | null>(null);
  const [clockOffset, setClockOffset] = useState(0);
  const [connected, setConnected] = useState(true);
  const [notice, showNotice] = useState<Notice | null>(null);
  const token = useRef<string | null>(null);
  const refreshing = useRef(false);
  /** Set while the teacher is being changed, so old answers are ignored. */
  const switching = useRef(false);

  const apply = useCallback((state: TabletState) => {
    setData(state);
    setClockOffset(Date.parse(state.serverTime) - Date.now());
    setConnected(true);
  }, []);

  const forget = useCallback(async (message: Notice | null) => {
    token.current = null;
    setData(null);
    setConnected(true);
    setStatus('setup');
    showNotice(message);
    await deleteToken().catch(() => {});
  }, []);

  const handleRemoved = useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiError && error.code === 'TABLET_REMOVED')) return false;
      forget({ kind: 'error', text: `This tablet was disconnected. ${error.message}` });
      return true;
    },
    [forget],
  );

  const refresh = useCallback(async () => {
    const current = token.current;
    if (!current || refreshing.current || switching.current) return;
    refreshing.current = true;
    const stale = () => token.current !== current || switching.current;
    try {
      const state = await fetchState(current);
      if (!stale()) apply(state);
    } catch (error) {
      if (!stale() && !handleRemoved(error)) setConnected(false);
    } finally {
      refreshing.current = false;
    }
  }, [apply, handleRemoved]);

  const setup = useCallback(
    async (code: string) => {
      switching.current = true;
      try {
        const answer = await setupTablet(code, token.current ?? undefined);
        await saveToken(answer.tabletToken);
        token.current = answer.tabletToken;
        apply(answer.state);
        setStatus('ready');
        showNotice({ kind: 'success', text: `Tablet is set up for ${answer.teacher.name}` });
      } finally {
        switching.current = false;
      }
    },
    [apply],
  );

  const getToken = useCallback(() => token.current, []);

  useEffect(() => {
    readToken()
      .catch(() => null)
      .then((saved) => {
        token.current = saved;
        setStatus(saved ? 'ready' : 'setup');
      });
  }, []);

  useEffect(() => {
    if (status !== 'ready') return;
    refresh();
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    const timer = setInterval(refresh, REFRESH_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [status, refresh]);

  return (
    <TabletContext
      value={{
        status,
        data,
        clockOffset,
        connected,
        notice,
        showNotice,
        getToken,
        refresh,
        setup,
        handleRemoved,
      }}>
      {children}
    </TabletContext>
  );
}

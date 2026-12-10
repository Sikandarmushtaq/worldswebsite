import { useCallback, useEffect, useRef, useState } from 'react';
import { POLL_MS } from '../config';
import { isTerminalProvisioningStatus, provisioningNeedsAction } from '../status';

export function useProvisioningPoll(api, provisioningId, { enabled = true, onTerminal } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(Boolean(provisioningId && enabled));
  const delayRef = useRef(POLL_MS.initial);
  const onTerminalRef = useRef(onTerminal);
  onTerminalRef.current = onTerminal;

  const reload = useCallback(async () => {
    if (!provisioningId) return null;
    setLoading(true);
    setError(null);
    try {
      const next = await api.provisioningStatus(provisioningId);
      setData(next);
      if (isTerminalProvisioningStatus(next?.status) || provisioningNeedsAction(next?.status)) {
        onTerminalRef.current?.(next);
      }
      return next;
    } catch (failure) {
      setError(failure);
      return null;
    } finally {
      setLoading(false);
    }
  }, [api, provisioningId]);

  useEffect(() => {
    if (!enabled || !provisioningId) return undefined;
    let cancelled = false;
    let timer;

    async function tick() {
      if (cancelled) return;
      const next = await reload();
      if (cancelled || !next) return;
      if (isTerminalProvisioningStatus(next.status) || provisioningNeedsAction(next.status)) return;
      delayRef.current = Math.min(Math.round(delayRef.current * POLL_MS.backoff), POLL_MS.max);
      timer = setTimeout(tick, delayRef.current);
    }

    delayRef.current = POLL_MS.initial;
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, provisioningId, reload]);

  return { data, error, loading, reload, setData };
}
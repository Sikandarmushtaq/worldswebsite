import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from '../../AdminContext';
import { featureProbeSearchBody } from '../apiShapes';
import { isProvisioningDisabled } from '../response';

export function useProvisioningFeature() {
  const { api } = useAdmin();
  const [state, setState] = useState({ ready: false, enabled: true });

  const probe = useCallback(async () => {
    try {
      await api.searchProvisioningNumbers(featureProbeSearchBody());
      setState({ ready: true, enabled: true });
    } catch (error) {
      if (isProvisioningDisabled(error)) setState({ ready: true, enabled: false });
      else setState({ ready: true, enabled: true });
    }
  }, [api]);

  useEffect(() => {
    probe();
  }, [probe]);

  return { ...state, reload: probe };
}

/** @deprecated use useProvisioningFeature */
export function useUnifiedProvisioningAvailable() {
  const { ready, enabled, reload } = useProvisioningFeature();
  return { ready, available: enabled, reload };
}
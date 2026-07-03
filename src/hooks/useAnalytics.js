import { useMemo, useState } from 'react';
import { getAnalyticsSnapshot } from '../services/analyticsService';

export default function useAnalytics() {
  const [range, setRange] = useState('last30');
  const snapshot = useMemo(() => getAnalyticsSnapshot(range), [range]);

  return { range, setRange, ...snapshot };
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getAllPricing,
  updatePrice as serviceUpdatePrice,
  toggleEnabled as serviceToggleEnabled,
} from '../services/pricingService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = { category: ALL_VALUE, enabled: ALL_VALUE, currency: ALL_VALUE };

export default function useMarketplacePricing() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAllPricing()
      .then((data) => {
        if (!cancelled) { setRules(data); setLoading(false); }
      })
      .catch((err) => {
        if (!cancelled) { setError(err); setLoading(false); }
      });
    return () => { cancelled = true; };
  }, []);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const filteredRules = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return rules.filter((rule) => {
      const matchesSearch =
        !term ||
        rule.pricingKey.toLowerCase().includes(term) ||
        rule.displayName.toLowerCase().includes(term);
      const matchesCategory = filters.category === ALL_VALUE || rule.category === filters.category;
      const matchesEnabled = filters.enabled === ALL_VALUE || rule.enabled === (filters.enabled === 'true');
      const matchesCurrency = filters.currency === ALL_VALUE || rule.currency === filters.currency;
      return matchesSearch && matchesCategory && matchesEnabled && matchesCurrency;
    });
  }, [rules, searchTerm, filters]);

  const summary = useMemo(() => {
    const lastUpdated = rules.reduce(
      (latest, rule) =>
        (rule.updatedAt && (!latest || rule.updatedAt > latest) ? rule.updatedAt : latest),
      null,
    );
    return {
      total: rules.length,
      active: rules.filter((rule) => rule.enabled).length,
      disabled: rules.filter((rule) => !rule.enabled).length,
      lastUpdated,
    };
  }, [rules]);

  const applyLocalUpdate = useCallback((id, changes) => {
    setRules((prev) => prev.map((rule) => (rule.id === id ? { ...rule, ...changes } : rule)));
  }, []);

  const updatePrice = useCallback(
    (id, newPrice) => {
      const rule = rules.find((r) => r.id === id);
      applyLocalUpdate(id, { currentPrice: newPrice, updatedAt: new Date().toISOString() });
      serviceUpdatePrice(id, newPrice, rule?.displayName).catch((err) =>
        console.error('[pricingService] updatePrice failed:', err),
      );
    },
    [rules, applyLocalUpdate],
  );

  const enableRule = useCallback(
    (id) => {
      applyLocalUpdate(id, { enabled: true, updatedAt: new Date().toISOString() });
      serviceToggleEnabled(id, true).catch((err) =>
        console.error('[pricingService] toggleEnabled failed:', err),
      );
    },
    [applyLocalUpdate],
  );

  const disableRule = useCallback(
    (id) => {
      applyLocalUpdate(id, { enabled: false, updatedAt: new Date().toISOString() });
      serviceToggleEnabled(id, false).catch((err) =>
        console.error('[pricingService] toggleEnabled failed:', err),
      );
    },
    [applyLocalUpdate],
  );

  return {
    rules,
    filteredRules,
    summary,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    updatePrice,
    enableRule,
    disableRule,
  };
}

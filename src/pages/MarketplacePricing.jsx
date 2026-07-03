import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import ToggleOnOutlinedIcon from '@mui/icons-material/ToggleOnOutlined';
import ToggleOffOutlinedIcon from '@mui/icons-material/ToggleOffOutlined';
import UpdateOutlinedIcon from '@mui/icons-material/UpdateOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

import PageHeader from '../components/common/PageHeader';
import DashboardStatCard from '../components/dashboard/DashboardStatCard';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import StatusChip from '../components/management/StatusChip';

import PricingRowActions from '../components/pricing/PricingRowActions';
import { getPricingColumns } from '../components/pricing/pricingTableColumns';
import { getPricingFilters } from '../components/pricing/pricingFilterConfig';
import { PRICING_ACTION_COPY } from '../components/pricing/pricingActionCopy';
import PricingOverviewTab from '../components/pricing/details/PricingOverviewTab';
import PricingHistoryTab from '../components/pricing/details/PricingHistoryTab';
import PricingSimulatorTab from '../components/pricing/details/PricingSimulatorTab';
import useMarketplacePricing from '../hooks/useMarketplacePricing';
import dayjs from '../utils/dayjs';

const PRICING_FILTERS = getPricingFilters();

function MarketplacePricing() {
  const {
    rules,
    filteredRules,
    summary,
    loading,
    error,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    updatePrice,
    enableRule,
    disableRule,
  } = useMarketplacePricing();

  const [editingId, setEditingId] = useState(null);
  const [selectedRuleId, setSelectedRuleId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInitialTab, setDrawerInitialTab] = useState(0);
  const [pendingEnable, setPendingEnable] = useState(null);
  const [pendingDisable, setPendingDisable] = useState(null);

  const selectedRule = useMemo(() => rules.find((rule) => rule.id === selectedRuleId) ?? null, [rules, selectedRuleId]);

  const summaryCards = [
    { id: 'total', label: 'Total Pricing Rules', value: summary.total, icon: SellOutlinedIcon, color: 'primary' },
    { id: 'active', label: 'Active Rules', value: summary.active, icon: ToggleOnOutlinedIcon, color: 'success' },
    { id: 'disabled', label: 'Disabled Rules', value: summary.disabled, icon: ToggleOffOutlinedIcon, color: 'warning' },
    {
      id: 'lastUpdated',
      label: 'Last Updated',
      value: summary.lastUpdated ? dayjs(summary.lastUpdated).fromNow() : '—',
      icon: UpdateOutlinedIcon,
      color: 'info',
    },
  ];

  const columns = useMemo(
    () =>
      getPricingColumns({
        editingId,
        onStartEdit: (id) => setEditingId(id),
        onSaveEdit: (id, newPrice) => {
          updatePrice(id, newPrice);
          setEditingId(null);
        },
        onCancelEdit: () => setEditingId(null),
      }),
    [editingId, updatePrice],
  );

  const handleView = (rule) => {
    setSelectedRuleId(rule.id);
    setDrawerInitialTab(0);
    setDrawerOpen(true);
  };

  const handleViewHistory = (rule) => {
    setSelectedRuleId(rule.id);
    setDrawerInitialTab(1);
    setDrawerOpen(true);
  };

  const handleConfirmEnable = () => {
    if (pendingEnable) {
      enableRule(pendingEnable.id);
      setPendingEnable(null);
    }
  };

  const handleConfirmDisable = () => {
    if (pendingDisable) {
      disableRule(pendingDisable.id);
      setPendingDisable(null);
    }
  };

  const detailTabs = selectedRule
    ? [
        { label: 'Overview', content: <PricingOverviewTab rule={selectedRule} /> },
        { label: 'History', content: <PricingHistoryTab rule={selectedRule} /> },
        { label: 'Pricing Simulator', content: <PricingSimulatorTab rule={selectedRule} /> },
      ]
    : [];

  return (
    <>
      <PageHeader title="Marketplace Pricing" breadcrumbs={[{ label: 'Marketplace Pricing' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load pricing rules: {error.message ?? String(error)}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <SearchToolbar placeholder="Search by pricing key or display name" onSearch={setSearchTerm} />
            <FilterBar filters={PRICING_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={columns}
        rows={filteredRules}
        loading={loading}
        onRowClick={handleView}
        renderRowActions={(rule) => (
          <PricingRowActions
            rule={rule}
            onView={handleView}
            onEditPrice={(r) => setEditingId(r.id)}
            onRequestEnable={(r) => setPendingEnable(r)}
            onRequestDisable={(r) => setPendingDisable(r)}
            onViewHistory={handleViewHistory}
          />
        )}
        emptyState={{
          icon: SearchOffOutlinedIcon,
          title: 'No pricing rules match your search',
          description: 'Try adjusting your search term or filters.',
        }}
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedRule?.displayName}
        subtitle={selectedRule?.pricingKey}
        avatarText={<SellOutlinedIcon fontSize="small" />}
        headerExtra={
          selectedRule && (
            <StatusChip status={selectedRule.enabled ? 'active' : 'inactive'} label={selectedRule.enabled ? 'Enabled' : 'Disabled'} />
          )
        }
        tabs={detailTabs}
        initialTabIndex={drawerInitialTab}
      />

      <ConfirmationDialog
        open={Boolean(pendingEnable)}
        onClose={() => setPendingEnable(null)}
        onConfirm={handleConfirmEnable}
        title={PRICING_ACTION_COPY.enable.title}
        description={PRICING_ACTION_COPY.enable.description}
        confirmLabel={PRICING_ACTION_COPY.enable.confirmLabel}
        confirmColor={PRICING_ACTION_COPY.enable.confirmColor}
      />

      <ConfirmationDialog
        open={Boolean(pendingDisable)}
        onClose={() => setPendingDisable(null)}
        onConfirm={handleConfirmDisable}
        title={PRICING_ACTION_COPY.disable.title}
        description={PRICING_ACTION_COPY.disable.description}
        confirmLabel={PRICING_ACTION_COPY.disable.confirmLabel}
        confirmColor={PRICING_ACTION_COPY.disable.confirmColor}
      />
    </>
  );
}

export default MarketplacePricing;

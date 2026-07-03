import Typography from '@mui/material/Typography';
import StatusChip from '../management/StatusChip';
import EditablePriceCell from './EditablePriceCell';
import dayjs from '../../utils/dayjs';

export function getPricingColumns({ editingId, onStartEdit, onSaveEdit, onCancelEdit }) {
  return [
    {
      id: 'category',
      label: 'Category',
      minWidth: 120,
      render: (row) => <Typography variant="body2">{row.category}</Typography>,
    },
    {
      id: 'pricingKey',
      label: 'Pricing Key',
      minWidth: 200,
      hideBelow: 'sm',
      render: (row) => (
        <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
          {row.pricingKey}
        </Typography>
      ),
    },
    {
      id: 'displayName',
      label: 'Display Name',
      minWidth: 220,
      render: (row) => (
        <Typography variant="body2" fontWeight={600}>
          {row.displayName}
        </Typography>
      ),
    },
    {
      id: 'currentPrice',
      label: 'Current Price',
      minWidth: 160,
      render: (row) => (
        <EditablePriceCell
          rule={row}
          isEditing={editingId === row.id}
          onStartEdit={onStartEdit}
          onSave={onSaveEdit}
          onCancel={onCancelEdit}
        />
      ),
    },
    {
      id: 'currency',
      label: 'Currency',
      minWidth: 90,
      hideBelow: 'md',
      render: (row) => <Typography variant="body2">{row.currency}</Typography>,
    },
    {
      id: 'enabled',
      label: 'Enabled',
      minWidth: 100,
      render: (row) => <StatusChip status={row.enabled ? 'active' : 'inactive'} label={row.enabled ? 'Enabled' : 'Disabled'} />,
    },
    {
      id: 'updatedAt',
      label: 'Updated At',
      minWidth: 130,
      hideBelow: 'lg',
      render: (row) => (
        <Typography variant="body2">
          {row.updatedAt ? dayjs(row.updatedAt).format('MMM D, YYYY') : '—'}
        </Typography>
      ),
    },
  ];
}

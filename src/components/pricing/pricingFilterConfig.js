import { getPricingFilterOptions } from '../../services/pricingService';

const toOptions = (values) => values.map((value) => ({ value, label: value }));

export function getPricingFilters() {
  const { category, currency } = getPricingFilterOptions();

  return [
    {
      key: 'category',
      label: 'Category',
      options: toOptions(category),
    },
    {
      key: 'enabled',
      label: 'Enabled',
      options: [
        { value: 'true', label: 'Enabled' },
        { value: 'false', label: 'Disabled' },
      ],
    },
    {
      key: 'currency',
      label: 'Currency',
      options: toOptions(currency),
    },
  ];
}

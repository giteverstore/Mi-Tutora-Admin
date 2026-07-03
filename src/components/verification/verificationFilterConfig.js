import { getVerificationFilterOptions } from '../../services/verificationService';

const toOptions = (values) => values.map((value) => ({ value, label: value }));

export function getVerificationFilters() {
  const { category, verificationType } = getVerificationFilterOptions();

  return [
    {
      key: 'status',
      label: 'Verification Status',
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'needs_reupload', label: 'Needs Re-upload' },
      ],
    },
    {
      key: 'verificationType',
      label: 'Verification Type',
      options: toOptions(verificationType),
    },
    {
      key: 'category',
      label: 'Teaching Category',
      options: toOptions(category),
    },
  ];
}

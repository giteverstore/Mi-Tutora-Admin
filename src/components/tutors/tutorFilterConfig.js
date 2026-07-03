export function getTutorFilters() {
  return [
    {
      key: 'verificationStatus',
      label: 'Verification',
      options: [
        { value: 'approved', label: 'Approved' },
        { value: 'pending', label: 'Pending' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'not_submitted', label: 'Not Submitted' },
      ],
    },
    {
      key: 'accountStatus',
      label: 'Account Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'suspended', label: 'Suspended' },
        { value: 'terminated', label: 'Terminated' },
      ],
    },
    {
      key: 'category',
      label: 'Category',
      options: [
        { value: 'School', label: 'School' },
        { value: 'Programming', label: 'Programming' },
        { value: 'Languages', label: 'Languages' },
        { value: 'Competitive', label: 'Competitive' },
        { value: 'International', label: 'International' },
      ],
    },
    {
      key: 'tier',
      label: 'Tier',
      options: [
        { value: 'PREMIUM', label: 'Premium' },
        { value: 'VERIFIED', label: 'Verified' },
        { value: 'FREE', label: 'Free' },
      ],
    },
    {
      key: 'rating',
      label: 'Rating',
      options: [
        { value: '4plus', label: '4+ Stars' },
        { value: '3plus', label: '3+ Stars' },
        { value: 'below3', label: 'Below 3' },
      ],
    },
    {
      key: 'mode',
      label: 'Teaching Mode',
      options: [
        { value: 'online', label: 'Online' },
        { value: 'offline', label: 'Offline' },
        { value: 'both', label: 'Both' },
      ],
    },
  ];
}

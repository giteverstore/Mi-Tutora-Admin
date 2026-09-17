export function getStudentFilters() {
  return [
    {
      key: 'accountStatus',
      label: 'Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
      ],
    },
    {
      key: 'category',
      label: 'Category',
      options: [
        { value: 'school', label: 'School' },
        { value: 'programming', label: 'Programming' },
        { value: 'languages', label: 'Languages' },
      ],
    },
    {
      key: 'board',
      label: 'Board',
      options: [
        { value: 'CBSE', label: 'CBSE' },
        { value: 'ICSE', label: 'ICSE' },
        { value: 'State Board', label: 'State Board' },
        { value: 'IB / IGCSE', label: 'IB / IGCSE' },
      ],
    },
    {
      key: 'preferredMode',
      label: 'Learning Mode',
      options: [
        { value: 'online', label: 'Online' },
        { value: 'offline', label: 'Offline' },
        { value: 'both', label: 'Both' },
      ],
    },
  ];
}

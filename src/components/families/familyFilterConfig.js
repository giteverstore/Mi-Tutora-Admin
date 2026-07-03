export function getFamilyFilters() {
  return [
    {
      key: 'accountStatus',
      label: 'Status',
      options: [
        { value: 'active',     label: 'Active' },
        { value: 'suspended',  label: 'Suspended' },
        { value: 'terminated', label: 'Terminated' },
      ],
    },
    {
      key: 'hasStudents',
      label: 'Students',
      options: [
        { value: 'yes', label: 'Has Students' },
        { value: 'no',  label: 'No Students' },
      ],
    },
  ];
}

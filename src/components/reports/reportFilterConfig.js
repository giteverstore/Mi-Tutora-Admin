import { getReportFilterOptions } from '../../services/reportService';

const toOptions = (values) => values.map((value) => ({ value, label: value }));

export function getReportFilters() {
  const { category } = getReportFilterOptions();
  return [
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'under_review', label: 'Under Review' },
        { value: 'resolved', label: 'Resolved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'dismissed', label: 'Dismissed' },
      ],
    },
    {
      key: 'priority',
      label: 'Priority',
      options: [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
        { value: 'critical', label: 'Critical' },
      ],
    },
    {
      key: 'category',
      label: 'Category',
      options: toOptions(category),
    },
    {
      key: 'submissionDate',
      label: 'Submission Date',
      options: [
        { value: 'today', label: 'Today' },
        { value: 'last7', label: 'Last 7 Days' },
        { value: 'last30', label: 'Last 30 Days' },
      ],
    },
  ];
}

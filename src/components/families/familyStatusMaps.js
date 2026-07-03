// Maps Firestore status values to the shared StatusChip vocabulary.
// tuition_requests.status: 'open' | 'closed' | 'demo_pending_payment'
// applications.status: full lifecycle (see FIRESTORE_DATABASE_SCHEMA_V2.md §3.6)

export const REQUEST_STATUS_KEY = {
  open:                 'pending',
  demo_pending_payment: 'underReview',
  closed:               'completed',
};

export const REQUEST_STATUS_LABEL = {
  open:                 'Open',
  demo_pending_payment: 'Demo Pending',
  closed:               'Closed',
};

export const APPLICATION_STATUS_KEY = {
  applied:              'pending',
  negotiating:          'underReview',
  payment_pending:      'underReview',
  payment_completed:    'approved',
  demo_scheduled:       'approved',
  contact_unlocked:     'approved',
  demo_completed:       'completed',
  tuition_started:      'active',
  demo_pending_payment: 'underReview',
  demo_booked:          'approved',
  rejected:             'rejected',
  withdrawn:            'rejected',
  expired:              'rejected',
};

export const APPLICATION_STATUS_LABEL = {
  applied:              'Applied',
  negotiating:          'Negotiating',
  payment_pending:      'Payment Pending',
  payment_completed:    'Payment Done',
  demo_scheduled:       'Demo Scheduled',
  contact_unlocked:     'Contact Unlocked',
  demo_completed:       'Demo Done',
  tuition_started:      'Active Tuition',
  demo_pending_payment: 'Demo Pending',
  demo_booked:          'Demo Booked',
  rejected:             'Rejected',
  withdrawn:            'Withdrawn',
  expired:              'Expired',
};

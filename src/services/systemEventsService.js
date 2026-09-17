import { SystemEventsRepository, SERVICE_KEYS } from '../repositories/systemEventsRepository';

// Display metadata for every monitored service, real or not-yet-integrated.
// Keyed to SERVICE_KEYS so adding a real check later never requires touching this list.
export const SERVICE_DEFINITIONS = [
  { key: SERVICE_KEYS.FIRESTORE, label: 'Firestore', description: 'Primary application database' },
  { key: SERVICE_KEYS.AUTH, label: 'Firebase Authentication', description: 'Admin and user sign-in' },
  { key: SERVICE_KEYS.CLOUD_FUNCTIONS, label: 'Cloud Functions', description: 'Server-side automation and triggers' },
  { key: SERVICE_KEYS.PAYMENT_GATEWAY, label: 'Payment Gateway', description: 'Payment processing integration' },
  { key: SERVICE_KEYS.NOTIFICATION_SERVICE, label: 'Notification Service', description: 'Push and email notifications' },
  { key: SERVICE_KEYS.STORAGE, label: 'Storage', description: 'Tutor document uploads' },
];

export async function getSystemEvents() {
  const results = await SystemEventsRepository.checkAll();
  return SERVICE_DEFINITIONS.map((def) => ({
    ...def,
    status: results[def.key]?.status ?? 'unknown',
    message: results[def.key]?.message ?? 'Integration Pending',
    checkedAt: results[def.key]?.checkedAt ?? null,
  }));
}

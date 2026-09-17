import { FamilyRepository } from '../repositories/familyRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

function logFailed(err) {
  console.error('[adminActivityService] logActivity failed:', err);
}

export function getFamilies() {
  return FamilyRepository.getAll();
}

export async function suspendFamily(parentId, reason, familyName) {
  await FamilyRepository.suspendFamily(parentId, reason);
  logActivity(ACTIVITY_TYPES.FAMILY_SUSPENDED, `Family "${familyName || parentId}" suspended`, {
    entityType: 'family',
    entityId: parentId,
    entityName: familyName ?? null,
  }).catch(logFailed);
}

export async function reactivateFamily(parentId, familyName) {
  await FamilyRepository.reactivateFamily(parentId);
  logActivity(ACTIVITY_TYPES.FAMILY_REACTIVATED, `Family "${familyName || parentId}" reactivated`, {
    entityType: 'family',
    entityId: parentId,
    entityName: familyName ?? null,
  }).catch(logFailed);
}

export function terminateFamily(parentId) {
  return FamilyRepository.terminateFamily(parentId);
}

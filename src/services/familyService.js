import { FamilyRepository } from '../repositories/familyRepository';

export function getFamilies() {
  return FamilyRepository.getAll();
}

export function suspendFamily(parentId, reason) {
  return FamilyRepository.suspendFamily(parentId, reason);
}

export function reactivateFamily(parentId) {
  return FamilyRepository.reactivateFamily(parentId);
}

export function terminateFamily(parentId) {
  return FamilyRepository.terminateFamily(parentId);
}

import { PlatformConfigRepository } from '../repositories/platformConfigRepository';

export function getConfig() {
  return PlatformConfigRepository.getConfig();
}

export function updateSection(fields) {
  return PlatformConfigRepository.updateSection(fields);
}

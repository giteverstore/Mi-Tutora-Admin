import { PricingRepository } from '../repositories/pricingRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

export function getAllPricing() {
  return PricingRepository.getAllPricing();
}

export function getPricingById(id) {
  return PricingRepository.getPricingById(id);
}

export async function updatePrice(id, price, displayName) {
  await PricingRepository.updatePrice(id, price);
  logActivity(ACTIVITY_TYPES.PRICING_UPDATED, `Pricing updated for "${displayName || id}" to ₹${price}`, {
    entityType: 'pricing',
    entityId: id,
    entityName: displayName ?? null,
  }).catch((err) => console.error('[adminActivityService] logActivity failed:', err));
}

export function toggleEnabled(id, enabled) {
  return PricingRepository.toggleEnabled(id, enabled);
}

export function getPricingFilterOptions() {
  return {
    category: ['Competitive', 'General', 'International', 'Languages', 'Programming', 'School'],
    currency: ['INR'],
  };
}

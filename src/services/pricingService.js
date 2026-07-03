import { PricingRepository } from '../repositories/pricingRepository';

export function getAllPricing() {
  return PricingRepository.getAllPricing();
}

export function getPricingById(id) {
  return PricingRepository.getPricingById(id);
}

export function updatePrice(id, price) {
  return PricingRepository.updatePrice(id, price);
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

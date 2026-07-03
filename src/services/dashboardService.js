import { DashboardRepository } from '../repositories/dashboardRepository';

export async function getDashboardData() {
  return DashboardRepository.getSummary();
}

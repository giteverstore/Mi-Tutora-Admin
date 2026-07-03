import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import { FamilyRepository } from '../repositories/familyRepository';
import { registerSearchProvider } from './searchRegistry';

let _cache = null;
let _cacheTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function searchParents(term) {
  const now = Date.now();
  if (!_cache || now - _cacheTime > CACHE_TTL_MS) {
    _cache = await FamilyRepository.getAll();
    _cacheTime = now;
  }
  const lower = term.toLowerCase();
  return _cache
    .filter(
      (f) =>
        f.name.toLowerCase().includes(lower) ||
        (f.platformUserId ?? '').toLowerCase().includes(lower) ||
        f.email.toLowerCase().includes(lower) ||
        f.phone.includes(lower) ||
        f.city.toLowerCase().includes(lower),
    )
    .slice(0, 6)
    .map((f) => ({
      id: f.id,
      label: f.name,
      sublabel: f.platformUserId ?? f.city,
      url: `/families/${f.id}`,
    }));
}

export const parentSearchProvider = {
  entity: 'parent',
  label: 'Parents',
  icon: FamilyRestroomOutlinedIcon,
  color: 'info',
  search: searchParents,
};

registerSearchProvider(parentSearchProvider);

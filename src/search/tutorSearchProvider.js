import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { TutorRepository } from '../repositories/tutorRepository';
import { registerSearchProvider } from './searchRegistry';

let _cache = null;
let _cacheTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function searchTutors(term) {
  const now = Date.now();
  if (!_cache || now - _cacheTime > CACHE_TTL_MS) {
    _cache = await TutorRepository.getAll();
    _cacheTime = now;
  }
  const lower = term.toLowerCase();
  return _cache
    .filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        (t.platformUserId ?? '').toLowerCase().includes(lower) ||
        t.email.toLowerCase().includes(lower) ||
        t.city.toLowerCase().includes(lower),
    )
    .slice(0, 6)
    .map((t) => ({
      id: t.id,
      label: t.name,
      sublabel: t.platformUserId ?? t.email,
      url: `/tutors/${t.id}`,
    }));
}

export const tutorSearchProvider = {
  entity: 'tutor',
  label: 'Tutors',
  icon: SchoolOutlinedIcon,
  color: 'primary',
  search: searchTutors,
};

registerSearchProvider(tutorSearchProvider);

/**
 * Global search provider registry.
 *
 * Provider shape:
 * {
 *   entity:  string,                    // slug: 'tutor' | 'parent' | 'student' | 'report' | 'application'
 *   label:   string,                    // display name: 'Tutors'
 *   icon:    React.ComponentType,       // MUI icon
 *   color:   string,                    // theme palette key: 'primary' | 'info' | ...
 *   search:  (term: string) =>
 *              Promise<SearchResult[]>, // async search function
 * }
 *
 * SearchResult shape:
 * { id: string, label: string, sublabel?: string, url: string }
 */

const _providers = new Map();

export function registerSearchProvider(provider) {
  _providers.set(provider.entity, provider);
}

export function getSearchProviders() {
  return [..._providers.values()];
}

export function getSearchProvider(entity) {
  return _providers.get(entity) ?? null;
}

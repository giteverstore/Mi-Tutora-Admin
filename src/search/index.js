// Import all providers to trigger self-registration via registerSearchProvider().
// Add new providers here as modules are built.
import './tutorSearchProvider';
import './reportSearchProvider';
import './parentSearchProvider';
import './commandProvider';

export { getSearchProviders, getSearchProvider, registerSearchProvider } from './searchRegistry';

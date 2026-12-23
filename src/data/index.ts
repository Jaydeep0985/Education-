import { EraId, NotePage } from '../types/history';
import { ANCIENT_PAGES } from './ancientHistory';
import { ART_CULTURE_PAGES } from './artCulture';
import { ERAS, ERA_MAP } from './eras';
import { MEDIEVAL_PAGES } from './medievalHistory';
import { MODERN_PAGES } from './modernHistory';
import { WORLD_HISTORY_PAGES } from './worldHistory';

export const ALL_PAGES: NotePage[] = [
  ...ANCIENT_PAGES,
  ...MEDIEVAL_PAGES,
  ...MODERN_PAGES,
  ...ART_CULTURE_PAGES,
  ...WORLD_HISTORY_PAGES,
].sort((a, b) => a.pageNumber - b.pageNumber);

export { ERAS, ERA_MAP };

export function getPagesByEra(era: EraId | 'all'): NotePage[] {
  if (era === 'all') return ALL_PAGES;
  return ALL_PAGES.filter((p) => p.era === era);
}

export function getPageByNumber(n: number): NotePage {
  return ALL_PAGES.find((p) => p.pageNumber === n) ?? ALL_PAGES[0];
}

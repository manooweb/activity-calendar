/*
 * API publique de @manooweb/activity-calendar : ce que les applications peuvent importer.
 */
export { Calendrier, CLE_SURPRISES_VUES, ICONE_PAR_DEFAUT } from './lib/calendrier/calendrier';
export type { MediaSurprise, Surprise, Surprises } from './lib/calendrier/calendrier';
export type { Sortie } from './lib/sortie';
export { estValidee, formatDuree, formatDureeLongue, formatKm } from './lib/sortie';

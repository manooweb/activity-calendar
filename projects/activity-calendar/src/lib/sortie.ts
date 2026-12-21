/** Une sortie de course à pied, telle que relevée sur Strava. */
export interface Sortie {
  /** Date au format AAAA-MM-JJ. */
  date: string;
  dureeSecondes: number;
  distanceKm: number;
}

/** Une sortie est validée si elle dure au moins l'objectif (0 : toute sortie compte). */
export function estValidee(sortie: Sortie, objectifSecondes = 0): boolean {
  return sortie.dureeSecondes >= objectifSecondes;
}

/** 1712 → "28:32" ; dès une heure, 5837 → "1:37:17" */
export function formatDuree(secondes: number): string {
  const heures = Math.floor(secondes / 3600);
  const minutes = Math.floor((secondes % 3600) / 60);
  const ss = String(secondes % 60).padStart(2, '0');
  return heures > 0 ? `${heures}:${String(minutes).padStart(2, '0')}:${ss}` : `${minutes}:${ss}`;
}

/** 12918 → "3 h 35" */
export function formatDureeLongue(secondes: number): string {
  const heures = Math.floor(secondes / 3600);
  const minutes = Math.floor((secondes % 3600) / 60);
  return `${heures} h ${String(minutes).padStart(2, '0')}`;
}

/** 5.07 → "5,07" */
export function formatKm(km: number): string {
  return km.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

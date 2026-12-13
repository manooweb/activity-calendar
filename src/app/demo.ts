import { Component } from '@angular/core';
import { Calendrier, Sortie } from '@manooweb/activity-calendar';

/** Séances fictives : une sortie par jour ou presque, de durée variable. */
function seancesFictives(annee: number, mois: number): Sortie[] {
  const durees = [1712, 1821, 1932, 2005, 1650, 2410, 0, 1890, 1805, 2210];
  return durees.flatMap((duree, i) => {
    if (!duree) return [];
    const jour = String(i + 1).padStart(2, '0');
    const date = `${annee}-${String(mois).padStart(2, '0')}-${jour}`;
    return [{ date, dureeSecondes: duree, distanceKm: Math.round((duree / 360) * 100) / 100 }];
  });
}

/** Page de démonstration de la bibliothèque : style par défaut, puis personnalisé. */
@Component({
  selector: 'app-root',
  imports: [Calendrier],
  templateUrl: './demo.html',
  styleUrl: './demo.scss',
})
export class Demo {
  protected readonly sorties = seancesFictives(2026, 3);
}

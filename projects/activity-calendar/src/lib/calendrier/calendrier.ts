import { Component, computed, input } from '@angular/core';
import { Jour } from '../jour/jour';
import { grilleDuMois } from '../grille';
import { estValidee, formatDureeLongue, formatKm, Sortie } from '../sortie';

/** Calendrier d'un mois, du lundi au dimanche, avec le bilan du défi. */
@Component({
  selector: 'mw-calendrier',
  imports: [Jour],
  templateUrl: './calendrier.html',
  styleUrl: './calendrier.scss',
})
export class Calendrier {
  readonly annee = input.required<number>();
  readonly mois = input.required<number>();
  readonly sorties = input<Sortie[]>([]);
  /** Date du jour (AAAA-MM-JJ) : les jours suivants sont grisés. */
  readonly aujourdhui = input(new Date().toISOString().slice(0, 10));
  /** Durée minimale (en secondes) pour qu'une sortie soit validée ; 0 : toute sortie compte. */
  readonly objectifSecondes = input(0);

  protected readonly libelles = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  protected readonly cases = computed(() =>
    grilleDuMois(this.annee(), this.mois(), this.sorties()),
  );

  protected readonly titre = computed(() =>
    new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      Date.UTC(this.annee(), this.mois() - 1, 1),
    ),
  );

  /** Sorties du mois affiché (les jours des mois voisins ne comptent pas). */
  private readonly sortiesDuMois = computed(() =>
    this.cases().flatMap((c) => (c.dansLeMois && c.sortie ? [c.sortie] : [])),
  );

  protected readonly joursValides = computed(
    () => this.sortiesDuMois().filter((s) => estValidee(s, this.objectifSecondes())).length,
  );
  protected readonly dureeTotale = computed(() =>
    formatDureeLongue(this.sortiesDuMois().reduce((total, s) => total + s.dureeSecondes, 0)),
  );
  protected readonly distanceTotale = computed(() =>
    formatKm(this.sortiesDuMois().reduce((total, s) => total + s.distanceKm, 0)),
  );
}

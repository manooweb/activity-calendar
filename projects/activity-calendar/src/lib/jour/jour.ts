import { Component, computed, input, output, signal } from '@angular/core';
import { CaseJour } from '../grille';
import { estValidee, formatDuree, formatKm } from '../sortie';

/** Une case du calendrier : le numéro du jour et, s'il y en a une, la sortie. */
@Component({
  selector: 'mw-jour',
  templateUrl: './jour.html',
  styleUrl: './jour.scss',
  host: {
    '[class.hors-mois]': '!jour().dansLeMois',
    '[class.faite]': '!!jour().sortie',
    '[class.validee]': 'validee()',
    '[class.a-venir]': 'aVenir()',
    '[class.surprise]': 'surprise()',
    '[class.vue]': 'surprise() && vue()',
    '[class.ouverte]': 'ouverte()',
    '[class.en-ouverture]': 'enOuverture()',
    // La date permet à l'application de décorer certains jours avec sa propre feuille de style
    '[attr.data-date]': 'jour().date',
  },
})
export class Jour {
  readonly jour = input.required<CaseJour>();
  readonly aVenir = input(false);
  readonly objectifSecondes = input(0);
  /** La case cache une surprise : elle devient un bouton. */
  readonly surprise = input(false);
  /** Emoji affiché sur la porte de la surprise. */
  readonly icone = input('🎁');
  /** La surprise a déjà été ouverte (cette visite ou une précédente) : la porte reste ouverte. */
  readonly vue = input(false);
  /** La surprise de cette case est affichée en ce moment. */
  readonly ouverte = input(false);
  /** Clic (ou Entrée, Espace) sur la case. */
  readonly ouvrir = output<void>();

  /** La porte est en train de pivoter (avant l'affichage de la surprise). */
  protected readonly enOuverture = signal(false);

  /** Décalage de la vibration du cadeau selon le jour, pour que les cadeaux ne vibrent pas tous ensemble. */
  protected readonly decalage = computed(() => `${(this.jour().numero % 5) * 0.45}s`);

  protected readonly validee = computed(() => {
    const sortie = this.jour().sortie;
    return !!sortie && estValidee(sortie, this.objectifSecondes());
  });

  /** "9 décembre" : nom accessible du bouton, la case n'affichant que le numéro. */
  protected readonly dateLongue = computed(() =>
    new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
      new Date(this.jour().date),
    ),
  );

  /**
   * Première ouverture : la porte pivote sur sa charnière, puis la surprise s'affiche.
   * Porte déjà ouverte, ou animations refusées par le système : la surprise s'affiche tout de suite.
   */
  protected cliquer(): void {
    if (this.enOuverture()) return;
    if (this.vue() || !animationsPermises()) {
      this.ouvrir.emit();
      return;
    }
    this.enOuverture.set(true);
    setTimeout(() => {
      this.enOuverture.set(false);
      this.ouvrir.emit();
    }, DUREE_OUVERTURE_MS);
  }

  protected readonly formatDuree = formatDuree;
  protected readonly formatKm = formatKm;
}

/** Durée du pivot de la porte : identique à l'animation `pivot` de jour.css. */
const DUREE_OUVERTURE_MS = 650;

/** Pas d'animation au pré-rendu, en test (pas de matchMedia), ni si le système en demande moins. */
function animationsPermises(): boolean {
  return (
    typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

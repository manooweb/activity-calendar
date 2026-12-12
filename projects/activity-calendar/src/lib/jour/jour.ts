import { Component, computed, input, output } from '@angular/core';
import { CaseJour } from '../grille';
import { estValidee, formatDuree, formatKm } from '../sortie';

/** Une case du calendrier : le numéro du jour et, s'il y en a une, la sortie. */
@Component({
  selector: 'mw-jour',
  templateUrl: './jour.html',
  styleUrl: './jour.css',
  host: {
    '[class.hors-mois]': '!jour().dansLeMois',
    '[class.faite]': '!!jour().sortie',
    '[class.validee]': 'validee()',
    '[class.a-venir]': 'aVenir()',
    '[class.surprise]': 'surprise()',
    '[class.vue]': 'surprise() && vue()',
    '[class.ouverte]': 'ouverte()',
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
  /** La surprise a déjà été ouverte lors d'une visite (le cadeau reste, atténué). */
  readonly vue = input(false);
  /** La surprise de cette case est affichée en ce moment. */
  readonly ouverte = input(false);
  /** Clic (ou Entrée, Espace) sur la case. */
  readonly ouvrir = output<void>();

  protected readonly validee = computed(() => {
    const sortie = this.jour().sortie;
    return !!sortie && estValidee(sortie, this.objectifSecondes());
  });

  /** « 9 décembre » : nom accessible du bouton, la case n'affichant que le numéro. */
  protected readonly dateLongue = computed(() =>
    new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
      new Date(this.jour().date),
    ),
  );

  protected readonly formatDuree = formatDuree;
  protected readonly formatKm = formatKm;
}

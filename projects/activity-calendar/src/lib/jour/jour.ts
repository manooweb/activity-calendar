import { Component, computed, input } from '@angular/core';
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
    // La date permet à l'application de décorer certains jours avec sa propre feuille de style
    '[attr.data-date]': 'jour().date',
  },
})
export class Jour {
  readonly jour = input.required<CaseJour>();
  readonly aVenir = input(false);
  readonly objectifSecondes = input(0);

  protected readonly validee = computed(() => {
    const sortie = this.jour().sortie;
    return !!sortie && estValidee(sortie, this.objectifSecondes());
  });

  protected readonly formatDuree = formatDuree;
  protected readonly formatKm = formatKm;
}

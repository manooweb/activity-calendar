import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Jour } from '../jour/jour';
import { CaseJour, grilleDuMois } from '../grille';
import { estValidee, formatDureeLongue, formatKm, Sortie } from '../sortie';

/** Photo ou courte vidéo jointe à une surprise. */
export interface MediaSurprise {
  type: 'image' | 'video';
  /** Adresse du fichier (débarrassé de ses métadonnées : position GPS, date, appareil). */
  src: string;
  /** Description pour qui ne voit pas l'image (lecteurs d'écran). */
  alt: string;
  /** Vidéo : image affichée avant la lecture. */
  affiche?: string;
}

/** Une surprise : un texte, et éventuellement une photo ou une vidéo. */
export interface Surprise {
  /** Les retours à la ligne (\n) sont conservés à l'affichage. */
  texte: string;
  media?: MediaSurprise;
  /** Emoji de la porte et de la fenêtre (🎁 par défaut), par exemple 🎉 après Noël. */
  icone?: string;
}

/** Icône d'une surprise qui n'en précise pas. */
export const ICONE_PAR_DEFAUT = '🎁';

/** Surprises du calendrier de l'Avent, par date (AAAA-MM-JJ) : un texte seul, ou une surprise complète. */
export type Surprises = Readonly<Record<string, string | Surprise>>;

/** Clé du navigateur (localStorage) où sont retenues les cases déjà ouvertes. */
export const CLE_SURPRISES_VUES = 'mw-calendrier:surprises-vues';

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
  /**
   * Surprises à ouvrir. Une case n'en propose une que si sa séance est validée
   * et que le jour est passé : la surprise récompense la séance.
   */
  readonly surprises = input<Surprises>({});

  protected readonly libelles = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  protected readonly iconeParDefaut = ICONE_PAR_DEFAUT;

  /** Date de la case dont la surprise est affichée (null : aucune). */
  protected readonly ouverte = signal<string | null>(null);
  /** Dates des surprises déjà ouvertes, retenues d'une visite à l'autre. */
  protected readonly vues = signal<ReadonlySet<string>>(new Set());

  private readonly boite = viewChild<ElementRef<HTMLDialogElement>>('boite');

  constructor() {
    // La fenêtre suit l'état : ouverte quand une date est choisie, fermée sinon.
    effect(() => {
      const boite = this.boite()?.nativeElement;
      // showModal n'existe ni au pré-rendu ni dans certains environnements de test
      if (!boite || typeof boite.showModal !== 'function') return;
      if (this.ouverte() && !boite.open) boite.showModal();
      if (!this.ouverte() && boite.open) boite.close();
    });

    // Après le premier affichage seulement : au pré-rendu (serveur), il n'y a pas de localStorage,
    // et la page générée doit rester identique à celle du navigateur au démarrage.
    afterNextRender(() => this.vues.set(lireVues()));
  }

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

  /** La case propose-t-elle une surprise ? */
  protected aSurprise(c: CaseJour): boolean {
    return (
      c.dansLeMois &&
      !!c.sortie &&
      estValidee(c.sortie, this.objectifSecondes()) &&
      c.date <= this.aujourdhui() &&
      !!this.surpriseDu(c.date)
    );
  }

  /** Surprise affichée : la date en toutes lettres et le texte. */
  protected readonly surpriseOuverte = computed(() => {
    const date = this.ouverte();
    if (!date) return null;
    const jour = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(date));
    // "mercredi 9 décembre" → "Mercredi 9 décembre"
    return { jour: jour.charAt(0).toUpperCase() + jour.slice(1), ...this.surpriseDu(date)! };
  });

  /** Ouvre la surprise de la case, ou la referme si elle est déjà affichée. */
  protected basculer(date: string): void {
    if (this.ouverte() === date) {
      this.ouverte.set(null);
      return;
    }
    this.ouverte.set(date);
    if (!this.vues().has(date)) {
      const vues = new Set(this.vues()).add(date);
      this.vues.set(vues);
      ecrireVues(vues);
    }
  }

  protected fermer(): void {
    this.ouverte.set(null);
  }

  /** Icône de la porte d'une case (🎁 si la surprise n'en précise pas). */
  protected iconeDu(date: string): string {
    return this.surpriseDu(date)?.icone ?? ICONE_PAR_DEFAUT;
  }

  /** Surprise d'une date, toujours sous sa forme complète (un texte seul devient { texte }). */
  private surpriseDu(date: string): Surprise | undefined {
    const surprise = this.surprises()[date];
    return typeof surprise === 'string' ? { texte: surprise } : surprise;
  }

  /** Au moins une porte ouverte parmi les cases à surprise : on propose de les refermer. */
  protected readonly portesOuvertes = computed(() =>
    this.cases().some((c) => this.aSurprise(c) && this.vues().has(c.date)),
  );

  /** Referme toutes les portes : le visiteur retrouve le calendrier comme à sa première visite. */
  protected refermerPortes(): void {
    this.vues.set(new Set());
    ecrireVues(this.vues());
  }

  /** Un clic sur le fond (la fenêtre elle-même, hors de son contenu) la referme. */
  protected clicBoite(evenement: MouseEvent): void {
    if (evenement.target === evenement.currentTarget) this.fermer();
  }
}

/** localStorage peut être absent (pré-rendu) ou refusé (navigation privée) : on s'en passe. */
function lireVues(): Set<string> {
  try {
    const valeur = JSON.parse(localStorage.getItem(CLE_SURPRISES_VUES) ?? '[]');
    return new Set(Array.isArray(valeur) ? valeur.filter((d) => typeof d === 'string') : []);
  } catch {
    return new Set();
  }
}

function ecrireVues(vues: ReadonlySet<string>): void {
  try {
    localStorage.setItem(CLE_SURPRISES_VUES, JSON.stringify([...vues]));
  } catch {
    // Pas de mémoire entre les visites : les cadeaux redeviendront "neufs", sans gravité.
  }
}

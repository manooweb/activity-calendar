import { Sortie } from './sortie';

/** Une case du calendrier. */
export interface CaseJour {
  date: string;
  numero: number;
  dansLeMois: boolean;
  sortie?: Sortie;
}

const UN_JOUR = 24 * 60 * 60 * 1000;

/**
 * Cases du mois (1 = janvier), semaines complètes du lundi au dimanche :
 * les jours des mois voisins remplissent la première et la dernière semaine.
 * Les dates sont calculées en UTC pour ne pas dépendre du fuseau horaire.
 */
export function grilleDuMois(annee: number, mois: number, sorties: Sortie[]): CaseJour[] {
  const premier = Date.UTC(annee, mois - 1, 1);
  const dernier = Date.UTC(annee, mois, 0);
  const lundiAvant = (new Date(premier).getUTCDay() + 6) % 7; // lundi = 0
  const dimancheApres = 6 - ((new Date(dernier).getUTCDay() + 6) % 7);

  const cases: CaseJour[] = [];
  for (
    let t = premier - lundiAvant * UN_JOUR;
    t <= dernier + dimancheApres * UN_JOUR;
    t += UN_JOUR
  ) {
    const jour = new Date(t);
    const date = jour.toISOString().slice(0, 10);
    cases.push({
      date,
      numero: jour.getUTCDate(),
      dansLeMois: jour.getUTCMonth() === mois - 1,
      sortie: sorties.find((s) => s.date === date),
    });
  }
  return cases;
}

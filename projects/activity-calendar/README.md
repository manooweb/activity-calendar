# @manooweb/activity-calendar

Calendrier mensuel de séances sportives pour Angular : une case par jour, avec la durée et la distance de la séance, et le bilan du mois.

## Utilisation

```ts
import { Calendrier, Sortie } from '@manooweb/activity-calendar';

@Component({
  imports: [Calendrier],
  template: `<mw-calendrier
    [annee]="2026"
    [mois]="12"
    [objectifSecondes]="1800"
    [sorties]="sorties"
  />`,
})
export class MaPage {
  sorties: Sortie[] = [{ date: '2026-12-01', dureeSecondes: 1821, distanceKm: 5.07 }];
}
```

La bibliothèque ne charge aucune donnée : c'est l'application qui lui fournit les séances.

| Entrée             | Rôle                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `annee`, `mois`    | Mois affiché (mois de 1 à 12)                                                            |
| `sorties`          | Séances : date `AAAA-MM-JJ`, durée en secondes, distance en km                           |
| `objectifSecondes` | Durée minimale pour qu'une séance soit validée (par défaut 0 : toute séance compte)      |
| `aujourdhui`       | Date du jour `AAAA-MM-JJ` (par défaut : aujourd'hui) ; les jours suivants sont atténués  |
| `surprises`        | Facultatif : un texte par date `AAAA-MM-JJ`, révélé en ouvrant la case (voir ci-dessous) |

## Surprises (calendrier de l'Avent)

```ts
surprises: Surprises = { '2026-12-01': 'Le plus dur, c’est de remettre les chaussures.' };
```

Une case propose sa surprise si sa séance est validée, que le jour est passé et qu'un texte existe pour sa date.
Elle devient alors un bouton, marqué d'un 🎁 qui remue de temps en temps ; une phrase d'invitation s'affiche au-dessus de la grille.
Au clic (ou Entrée, Espace), le texte s'affiche dans une fenêtre centrée (`<dialog>` natif), visible quel que soit le défilement ; Échap, le bouton "Fermer" ou un clic à côté la referment.

Une surprise peut changer d'emoji avec `icone` (🎁 par défaut, `ICONE_PAR_DEFAUT`), par exemple `{ texte: 'Après Noël.', icone: '🎉' }`.
Les retours à la ligne du texte (`\n`) sont conservés : une phrase, puis un bilan, par exemple.

Les cases déjà ouvertes sont retenues dans le navigateur (`localStorage`, clé `CLE_SURPRISES_VUES`) : leur cadeau reste, atténué et immobile.
Un lien "Refermer les portes", sous la grille dès qu'une porte est ouverte, remet le calendrier comme à la première visite.
Sans `localStorage` (pré-rendu, navigation privée), le calendrier fonctionne sans cette mémoire.
Les animations sont coupées si le système demande moins d'animations (`prefers-reduced-motion`).

## Personnaliser l'apparence

Le texte prend la couleur de la page ; les nuances en sont dérivées, sur fond clair comme sombre.
Les variables CSS suivantes règlent le reste :

| Variable                                                                   | Rôle                      | Défaut                                  |
| -------------------------------------------------------------------------- | ------------------------- | --------------------------------------- |
| `--mw-accent`                                                              | Séances validées et bilan | `#2f9e44`                               |
| `--mw-calendrier-fond`, `--mw-calendrier-bordure`, `--mw-calendrier-ombre` | Carte du calendrier       | transparent, bordure légère, sans ombre |
| `--mw-surprise-fond`, `--mw-surprise-texte`                                | Fenêtre des surprises     | brun très sombre, texte blanc           |
| `--mw-case-fond`, `--mw-case-bordure`                                      | Cases des jours           | nuances de la couleur du texte          |

Chaque case (`mw-jour`) porte des classes et sa date, pour décorer certains jours depuis la feuille de style de l'application :
`hors-mois`, `faite` (une séance), `validee` (objectif atteint), `a-venir`, `surprise` (case à ouvrir), `vue` (déjà ouverte), `ouverte` (surprise affichée), et l'attribut `data-date` (`AAAA-MM-JJ`).

```css
/* Exemple : une étoile sur chaque 1er du mois */
mw-jour[data-date$='-01']:not(.hors-mois)::after {
  content: '⭐';
}
```

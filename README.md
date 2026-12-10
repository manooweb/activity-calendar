# activity-calendar

Code source de la bibliothèque Angular [`@manooweb/activity-calendar`](https://www.npmjs.com/package/@manooweb/activity-calendar) : un calendrier mensuel de séances sportives.

- `projects/activity-calendar/` : la bibliothèque (mode d'emploi dans son [README](projects/activity-calendar/README.md))
- `src/` : une page de démo, avec des séances fictives, dans le style par défaut puis personnalisé

```bash
npm install
npx ng serve                               # démo : http://localhost:4200
npx ng test activity-calendar --watch=false
npx ng build activity-calendar             # paquet dans dist/activity-calendar
```

## Publier une version

1. Monter la version dans `projects/activity-calendar/package.json`.
2. Pousser un tag identique : `git tag -a v0.2.0 -m "…" && git push origin v0.2.0`.
3. La GitHub Action teste, compile et envoie la version sur npm.
4. Valider la version en attente sur npmjs.com (publication en deux temps).

Licence MIT.

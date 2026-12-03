# Quiz règlement ITSF (PWA)

Quiz sur les Règles de match standard ITSF 3.0 (traduction française), installable sur téléphone et utilisable hors ligne.

- **Quiz du jour** : 8 questions + 2 mises en situation animées, difficulté croissante, erreurs qui reviennent 2 à 5 jours plus tard.
- **Entraînement libre** (`#libre`) : questions sans fin, une mise en situation toutes les 5 questions.
- **Mises en situation** (`#situations`) : uniquement les 31 animations, dans le désordre.

## Modifier
Le code est dans `src/` (`bank.js` questions, `sc.js` situations animées, `app.js` logique, `head.html` styles, `body.html` structure).
Après une modification : `./build.sh`, qui reconstruit `index.html` et change la version du cache de `sw.js`.

## Mettre en ligne (GitHub Pages)
Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
L'adresse sera `https://<compte>.github.io/quiz-itsf/`. Sur le téléphone : ouvrir l'adresse, puis « Ajouter à l'écran d'accueil ».
Les résultats sont gardés dans le navigateur de chaque appareil (localStorage).

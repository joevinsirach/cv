# CV · Joevin SIRACH

Version web du CV, hébergée sur GitHub Pages : https://joevinsirach.github.io/cv/

Site statique (HTML/CSS/JS), sans build. Tout le contenu est dans [`data.js`](data.js).

## Ajouter une collaboration

Dans `data.js`, ajoute une ligne dans `collaborations` (sous l'axe) ou `experiences` (au-dessus) :

```js
{ name: "Sephora", start: "2024-04", end: "2024-05" },
```

Options :

- `end: null` : en cours (la barre va jusqu'au mois actuel).
- `logo: "assets/logos/sephora.png"` : affiche un logo à la place du nom (PNG/SVG transparent, déposé dans `assets/logos/`). `logoHeight` règle sa hauteur (28 par défaut).
- `font: "serif"` ou `"script"` : style du nom quand il n'y a pas de logo (`"sans"` par défaut).
- `note: "(texte)"` : petite mention en italique après le logo.
- `level` : force la hauteur de la barre. Sans `level`, elle est calculée pour éviter que les logos se chevauchent.

Puis :

```sh
git commit -am "Ajout collab Sephora" && git push
```

Le site se met à jour tout seul en une minute environ.

## Carte de visite

https://joevinsirach.github.io/visitcard/ (repo [visitcard](https://github.com/joevinsirach/visitcard)) : QR code « ajouter le contact » (vCard), bouton de téléchargement de la fiche contact et liens directs (appel, email, sites, plan).

Le QR code (aussi celui de la page « Merci » du CV) est généré à partir de `person` dans `data.js` : modifier une coordonnée met tout à jour.

## Voir en local

```sh
python3 -m http.server 8765
```

puis ouvrir http://localhost:8765.

## PDF

Le bouton « Télécharger en PDF » (ou Cmd+P / Ctrl+P) exporte le CV en 3 pages **A4 paysage**, avec marges, couleurs conservées, nom sur chaque page et bouton d’impression masqué.

Dans Chrome : Imprimer → Destination « Enregistrer au format PDF », format A4, paysage, décocher « En-têtes et pieds de page ».

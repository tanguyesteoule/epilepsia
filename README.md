# Epilepsia ⚡

Un simulateur interactif pour vulgariser l'épilepsie. On déclenche une crise sur une ou plusieurs zones du cerveau, et une personne simulée montre ce que cela produit : ce qu'elle ressent, ce que voit l'entourage, l'état de sa conscience et un EEG simplifié.

**▶ En ligne : https://tanguyesteoule.github.io/epilepsia/**

## Lancer en local

Ouvrir `index.html` dans un navigateur récent. Il n'y a aucune dépendance et aucune compilation.

```bash
xdg-open index.html
```

## Ce que l'on peut faire

- **Cliquer sur des zones** (face externe et coupe médiane, hémisphère gauche ou droit) pour déclencher une crise focale.
- **Scénarios** : épilepsie temporale mésiale, marche jacksonienne, posture de l'escrimeur, chant ictal, sortie du corps, crise extatique, rire gélastique…
- **Crises généralisées** : absence, tonico-clonique, myoclonique, atonique.
- **▶ Laisser se propager** : la décharge recrute les zones voisines, passe à l'autre hémisphère, puis se généralise en crise tonico-clonique bilatérale.
- **■ Fin de crise** : affiche la phase post-critique (paralysie de Todd, aphasie, confusion…).
- **Hémisphère dominant** : change les symptômes liés au langage, comme l'aphasie ou le chant.
- **Cartes de symptômes** : un clic affiche ou masque le symptôme sur le personnage. Chaque carte cite ses sources.
- **Liens partageables** : `index.html#scenario=mtle`, `#gen=absence`, `#zones=L:motor,R:sma`, `#zones=L:hippocampus&spread`.

## Structure

| Fichier | Rôle |
|---|---|
| `js/data.js` | Base de données : zones, symptômes, crises généralisées, signes post-critiques, scénarios, références |
| `js/brain.js` | Schéma SVG du cerveau (zones cliquables, symétrie pour l'hémisphère droit) |
| `js/app.js` | Simulation : état, propagation, fusion des animations, classification ILAE, EEG |
| `css/style.css` | Style et animations du personnage |
| `LITTERATURE.md` | Synthèse scientifique, table zones → symptômes, limites |

## Avertissement

Outil pédagogique simplifié : il ne sert pas au diagnostic.

## Licences

- Code : [MIT](LICENSE)
- Contenu (textes, base de symptômes, illustrations) : [CC BY 4.0](LICENSE-CONTENT.md)

Les corrections et suggestions sont bienvenues via les *issues* GitHub.

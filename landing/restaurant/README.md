# Landing commerciale · Restaurants

Page de **vente** premium (hero, enjeux, transformation, positionnement, valeur, tarifs, CTA, intro aperçu).  
Distincte de l’**aperçu produit** (`index.html?client=mr-shawarma`).

## Servir correctement

Le dossier doit être servi depuis la **racine du dépôt**, pas depuis `builds/mr-shawarma/`.

Si `npx serve` tourne dans `builds/mr-shawarma` (port 3000 avec `-s`), toute URL inconnue — dont `/landing/restaurant/` — retombe sur l’aperçu SPA. Ce n’est pas la landing.

```bash
cd "VELORIQ SYSTEM"
npx serve -l 3000 .
```

Puis ouvrir : **http://localhost:3000/landing/restaurant/**

Vérifier le titre de l’onglet : `VELORIQ · Restaurants — Expérience digitale premium`.

## Langues (FR / EN / IT)

- Sélecteur dans l’en-tête · langue par défaut **FR** (`localStorage`: `veloriq-landing-restaurant-lang`)
- Fichiers : `i18n.json` (textes), `i18n.js` (application)

## Module Système d’automatisation

- Section **Valeur** (`#modules`) — carte `module--automation`
- Section **Modules complémentaires** sous les tarifs (`#addons`) — **+499€**

## Aperçu produit

Les liens `.link-preview` pointent vers `../../index.html?client=mr-shawarma` (moteur à la racine).

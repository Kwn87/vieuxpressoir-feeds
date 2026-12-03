# vieuxpressoir-feeds

Générateur des flux **Google Shopping** et **Meta** de Château Le Vieux Pressoir.
Il lit les produits actifs dans l'**Admin API Shopify** de la boutique,
écrit des fichiers XML statiques dans `public/`, et une tâche **GitHub Actions**
quotidienne les publie sur **GitHub Pages** à des adresses fixes. Pas de serveur,
pas de base de données : un script qui tourne puis s'arrête.

Adapté de `Kwn87/aydier-feeds` (même moteur, configuration propre au vin).

## Pays

Tous les pays possibles sont listés dans `ALL_MARKETS` (`src/config.ts`) ; seuls
ceux à `enabled: true` produisent des flux.

| Pays | État | Devise | Langue |
|---|---|---|---|
| France, Belgique, Luxembourg, Italie | ouverts | EUR | fr |
| Allemagne, Pays-Bas, Espagne, Autriche, Portugal, Irlande | bloqués | EUR | fr |

Ouvrir un pays : l'activer dans Shopify (Paramètres → Marchés, avec sa livraison),
passer son `enabled` à `true` et renseigner son `shipping`, pousser. `google-xx.xml` et `meta-xx.xml`
apparaissent et le pays rejoint les flux globaux.

Fiches en français : pour l'Italie, Google peut exiger l'italien ou l'anglais.

## Flux produits

Pour chaque pays ouvert, `google-<pays>.xml` et `meta-<pays>.xml`, plus
`google.xml` et `meta.xml` (tous les pays ouverts, un pays par ligne). Pour un
même pays, déclarer soit le flux du pays, soit le global, jamais les deux.

Adresses : `https://<utilisateur-github>.github.io/vieuxpressoir-feeds/<fichier>`.

## Règles propres au vin

- **Une ligne par produit** : la variante « Bouteille » (sinon la première). La
  fiche n'accepte pas `?variant=` et affiche toujours la bouteille ; une ligne
  magnum ou carton annoncerait un autre prix que la page.
- **Lien** : `https://chateaulevieuxpressoir.com/<handle>/` (fiches à la racine,
  sans `?currency=` : le site est en euros uniquement).
- **Prix** : `contextualPricing` par pays, donc le prix des Marchés Shopify.
- **EAN** : code-barres de la variante, sinon métachamp `lvp.ean13`.
- **Catégorie** : celle de Shopify, sinon `… > Alcoholic Beverages > Wine`.
- **Libellés internes** : `custom_label_0` appellation, `custom_label_1`
  millésime, `custom_label_2` famille de vin (métachamps `lvp.*`).
- **Livraison** : écrite dans le flux (`g:shipping`, Google et Meta), par pays,
  depuis `shipping` dans `ALL_MARKETS` : FR 8 €, offerte si l'article coûte
  50 € ou plus ; BE/LU 15 € ; IT 20 €. Délais FR/BE/LU : préparation 0–2 jours,
  acheminement 2–3 jours (ceux du site). Le coût est celui d'un article seul,
  comme l'exige Google. À modifier ici en même temps que dans Shopify.

## 1. App Shopify

App du Dev Dashboard « Vieux Pressoir Feeds » (organisation Château Le Vieux
Pressoir), scopes `read_products` + `read_inventory` uniquement. Le script
échange son Client ID et son Client secret contre un jeton de 24 h à chaque
exécution. Configuration dans `Kwn87/shopify-apps`, dossier
`vieux-pressoir-feeds/`.

## 2. En local

```bash
cp .env.example .env      # SHOPIFY_STORE_DOMAIN, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET
npm install
npm run generate          # écrit public/*.xml et affiche le nombre de lignes par flux
npm run typecheck
```

## 3. Publication (GitHub Actions + Pages)

1. Secrets du dépôt : `SHOPIFY_STORE_DOMAIN` (domaine `*.myshopify.com` de la boutique),
   `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`.
2. Settings → Pages → Source = GitHub Actions.
3. Actions → Generate product feeds → Run workflow. Ensuite chaque jour à 03:00 UTC.

## 4. Déclarer les adresses

- **Google Merchant Center** → Produits → Flux → flux principal → récupération
  programmée, quelques heures après 03:00 UTC.
- **Meta Commerce Manager** → Catalogue → Sources de données → flux programmé.

Vin : Google et Meta acceptent l'alcool avec restrictions (pays, âge ; Meta
demande une restriction d'âge sur le catalogue et les publicités).

## Structure

```
src/
  config.ts          pays, flux, variante retenue, métachamps lus
  index.ts           lecture unique → génération → écriture → validation
  fetch-shopify.ts   Admin GraphQL, pagination, prix par pays, métachamps lvp.*
  generators/        catalog.ts (champs), google.ts, meta.ts
  lib/               xml.ts, html.ts, category.ts, labels.ts
  validate.ts        champs obligatoires (journalise, ne bloque pas)
.github/workflows/generate-feeds.yml
```

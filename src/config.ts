import type { FeedConfig, Market, Product, Variant } from './types';

// ---------------------------------------------------------------------------
// Configuration centrale — pays, flux et règles propres au vin.
//
// Chaque pays possible est listé dans ALL_MARKETS. Seuls ceux à `enabled: true`
// sont interrogés et produisent des fichiers. Ouvrir un pays = passer son
// `enabled` à true (après l'avoir activé dans Shopify → Paramètres → Marchés
// et configuré sa livraison), puis pousser : google-xx.xml / meta-xx.xml
// apparaissent et le pays entre dans les flux globaux.
// ---------------------------------------------------------------------------

// Délais affichés sur le site (JSON-LD de la fiche) : préparation 0 à 2 jours
// ouvrés, acheminement 2 à 3 jours (France et Benelux).
const SITE_HANDLING: [number, number] = [0, 2];
const SITE_TRANSIT: [number, number] = [2, 3];

// Tarifs alignés sur Shopify → Livraison (et Shopify_LVP/app/lib/shipping-rates.ts).
// À mettre à jour ici en même temps que dans Shopify.
export const ALL_MARKETS: Record<string, Market> = {
  // Ouverts (livraison configurée dans Shopify au 2026-12-03).
  FR: {
    country: 'FR', currency: 'EUR', language: 'fr', enabled: true,
    shipping: { price: 8, freeFrom: 50, handlingDays: SITE_HANDLING, transitDays: SITE_TRANSIT },
  },
  BE: {
    country: 'BE', currency: 'EUR', language: 'fr', enabled: true,
    shipping: { price: 15, freeFrom: null, handlingDays: SITE_HANDLING, transitDays: SITE_TRANSIT },
  },
  LU: {
    country: 'LU', currency: 'EUR', language: 'fr', enabled: true,
    shipping: { price: 15, freeFrom: null, handlingDays: SITE_HANDLING, transitDays: SITE_TRANSIT },
  },
  // Fiches en français : Google peut refuser un flux en français pour l'Italie
  // (langue attendue : italien ou anglais). À surveiller dans Merchant Center.
  // Délais Italie non publiés sur le site : prix seul.
  IT: {
    country: 'IT', currency: 'EUR', language: 'fr', enabled: true,
    shipping: { price: 20, freeFrom: null },
  },
  // Bloqués pour le moment (pas de livraison configurée). Ajouter `shipping`
  // en même temps que `enabled: true`.
  DE: { country: 'DE', currency: 'EUR', language: 'fr', enabled: false },
  NL: { country: 'NL', currency: 'EUR', language: 'fr', enabled: false },
  ES: { country: 'ES', currency: 'EUR', language: 'fr', enabled: false },
  AT: { country: 'AT', currency: 'EUR', language: 'fr', enabled: false },
  PT: { country: 'PT', currency: 'EUR', language: 'fr', enabled: false },
  IE: { country: 'IE', currency: 'EUR', language: 'fr', enabled: false },
};

/** Pays ouverts : les seuls interrogés dans Shopify et présents dans les flux. */
export const MARKETS: Record<string, Market> = Object.fromEntries(
  Object.entries(ALL_MARKETS).filter(([, market]) => market.enabled),
);

const ENABLED = Object.keys(MARKETS);

/** Origine du site pour les <link> produits (voir .env.example). */
// `||` (et non `??`) : une Variable CI vide arrive en '' et doit aussi retomber ici.
export const SITE_URL = process.env.SITE_URL || 'https://chateaulevieuxpressoir.com';

export const STORE_NAME = 'Château Le Vieux Pressoir';
export const BRAND_FALLBACK = 'Château Le Vieux Pressoir';

/** Catégorie Google si le produit n'a pas de catégorie Shopify. */
export const DEFAULT_GOOGLE_CATEGORY = 'Food, Beverages & Tobacco > Beverages > Alcoholic Beverages > Wine';

/**
 * Variante retenue par produit. La fiche (`/{handle}/`) n'accepte pas de
 * paramètre ?variant= et affiche toujours la « Bouteille » : une ligne magnum
 * ou carton annoncerait un prix différent de la page (refus Google). On garde
 * donc une seule variante par produit, celle que la page affiche.
 */
export function feedVariants(product: Product): Variant[] {
  const bottle = product.variants.find((v) => v.title === 'Bouteille') ?? product.variants[0];
  return bottle ? [bottle] : [];
}

/**
 * Flux générés : un Google et un Meta par pays ouvert, plus un Google et un
 * Meta globaux (tous les pays ouverts). Pour un pays donné, déclarer soit le
 * flux du pays, soit le global, pas les deux (identifiants en double).
 */
export const FEEDS: FeedConfig[] = [
  ...ENABLED.map((c) => ({ id: `google-${c.toLowerCase()}`, platform: 'google' as const, markets: [c] })),
  ...ENABLED.map((c) => ({ id: `meta-${c.toLowerCase()}`, platform: 'meta' as const, markets: [c] })),
  { id: 'google', platform: 'google', markets: ENABLED },
  { id: 'meta', platform: 'meta', markets: ENABLED },
];

/** Métachamps lvp.* lus sur chaque produit (mêmes clés que le site Hydrogen). */
export const PRODUCT_METAFIELD_KEYS = ['appellation', 'millesime', 'wine_family', 'ean13'] as const;

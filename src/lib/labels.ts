// Libellés internes de campagne (non visibles des acheteurs), tirés des
// métachamps lvp.* du produit :
//   custom_label_0 → appellation (Saint-Émilion Grand Cru, Saint-Émilion…)
//   custom_label_1 → millésime (2016, 2019…)
//   custom_label_2 → famille de vin (rouge, rosé…)

import type { Product } from '../types';

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export const customLabel0 = (p: Product): string | null => clean(p.metafields.appellation);
export const customLabel1 = (p: Product): string | null => clean(p.metafields.millesime);
export const customLabel2 = (p: Product): string | null => clean(p.metafields.wine_family);

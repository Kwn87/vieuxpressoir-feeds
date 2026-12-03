import type { Market } from '../types';
import type { FeedNestedValue } from './xml';

// <g:shipping> d'une ligne : Google (et Meta) lisent le coût pour l'achat d'UN
// article. Le seuil de gratuité s'applique donc au prix de vente de l'article
// (une bouteille à 50 € ou plus part gratuitement en France).
export function buildShipping(market: Market, sellingPrice: number | null): FeedNestedValue | null {
  const rate = market.shipping;
  if (!rate) return null;
  const free = rate.freeFrom !== null && sellingPrice !== null && sellingPrice >= rate.freeFrom;
  const children = [
    { outputPath: 'g:country', value: market.country },
    { outputPath: 'g:service', value: 'Standard' },
    { outputPath: 'g:price', value: `${(free ? 0 : rate.price).toFixed(2)} ${market.currency}` },
  ];
  if (rate.handlingDays) {
    children.push(
      { outputPath: 'g:min_handling_time', value: String(rate.handlingDays[0]) },
      { outputPath: 'g:max_handling_time', value: String(rate.handlingDays[1]) },
    );
  }
  if (rate.transitDays) {
    children.push(
      { outputPath: 'g:min_transit_time', value: String(rate.transitDays[0]) },
      { outputPath: 'g:max_transit_time', value: String(rate.transitDays[1]) },
    );
  }
  return { children };
}

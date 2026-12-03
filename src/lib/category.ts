// Catégorie Google : la taxonomie Shopify est alignée sur celle de Google, on
// passe donc category.fullName tel quel, avec un repli « Wine » s'il manque.

import { DEFAULT_GOOGLE_CATEGORY } from '../config';

export function googleProductCategory(categoryFullName: string | null): string {
  return categoryFullName ?? DEFAULT_GOOGLE_CATEGORY;
}

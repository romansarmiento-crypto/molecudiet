export type SavedPlate = {
  id: string;
  name: string;
  items: { foodId: string; portion: number }[];
  savedAt: number;
};

const PLATES_KEY = 'molecudiet_saved_plates_v1';

export function loadSavedPlates(): SavedPlate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedPlates(plates: SavedPlate[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLATES_KEY, JSON.stringify(plates));
  } catch {}
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// Agrupa alimentos en secciones típicas de supermercado
export function shoppingGroup(foodCategory: string, foodType: string): string {
  const c = foodCategory.toLowerCase();
  if (c.includes('lácteo') || c.includes('probiótico')) return 'Lácteos';
  if (c.includes('leguminosa')) return 'Leguminosas';
  if (foodType === 'veggie') return 'Verduras';
  if (foodType === 'fruit') return 'Frutas';
  if (foodType === 'protein') return 'Proteínas';
  if (foodType === 'carb') return 'Cereales y tubérculos';
  if (foodType === 'fat' || foodType === 'fiber') return 'Grasas y semillas';
  if (foodType === 'drink') return 'Bebidas';
  if (foodType === 'ultra') return 'Ultraprocesados (moderar)';
  return 'Otros';
}

export const SHOPPING_ORDER = [
  'Verduras',
  'Frutas',
  'Proteínas',
  'Lácteos',
  'Cereales y tubérculos',
  'Leguminosas',
  'Grasas y semillas',
  'Bebidas',
  'Ultraprocesados (moderar)',
  'Otros',
];

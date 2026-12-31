export type MainCategoryId =
  | 'proteina'
  | 'carbohidratos-complejos'
  | 'grasas-saludables'
  | 'frutas-frescas'
  | 'fibra';

export type NutrientAmount = {
  proteinG?: number;
  proteinQuality?: number; // 0-1
  carbComplexG?: number;
  healthyFatG?: number;
  fiberG?: number;
  isFreshFruit?: boolean;
};

export type MainCategory = {
  id: MainCategoryId;
  name: string;
  emoji: string;
  definition: string;
  importance: string;
  sortLabel: string;
};

export const MAIN_CATEGORIES: MainCategory[] = [
  {
    id: 'proteina',
    name: 'Proteína',
    emoji: '🥩',
    definition:
      'Las proteínas son macromoléculas formadas por aminoácidos. Pueden ser de origen animal (carne, pescado, huevo, lácteos) o vegetal (legumbres, cereales, frutos secos, soya). La biodisponibilidad varía: las animales suelen tener un perfil de aminoácidos más completo y mayor digestibilidad; las vegetales mejoran al combinar legumbres y cereales.',
    importance:
      'Saciedad, reparación de tejidos, enzimas, hormonas y transporte de nutrientes. Aportar proteína en cada comida ayuda a moderar la respuesta glucémica.',
    sortLabel: 'Ordenado por proteína biodisponible (g/100 g)',
  },
  {
    id: 'carbohidratos-complejos',
    name: 'Carbohidratos complejos',
    emoji: '🌾',
    definition:
      'Los carbohidratos son la principal fuente de energía. Se clasifican en simples (azúcares libres) y complejos (almidones y fibra). Los complejos provienen de cereales integrales, tubérculos, legumbres y son de absorción lenta, con menor impacto glucémico.',
    importance:
      'Energía sostenida, fibra, saciedad y menor pico de glucosa frente a los carbohidratos refinados.',
    sortLabel: 'Ordenado por carbohidratos complejos (g/100 g)',
  },
  {
    id: 'grasas-saludables',
    name: 'Grasas saludables',
    emoji: '🥑',
    definition:
      'Las grasas son lípidos. Las saludables son monoinsaturadas (aceite de oliva, aguacate) y poliinsaturadas (omega-3 y omega-6 de pescado azul, frutos secos, semillas). Pueden ser de origen animal (pescado) o vegetal.',
    importance:
      'Membranas celulares, absorción de vitaminas liposolubles, saciedad y modulación de la inflamación.',
    sortLabel: 'Ordenado por grasa saludable (g/100 g)',
  },
  {
    id: 'frutas-frescas',
    name: 'Frutas frescas',
    emoji: '🍓',
    definition:
      'Las frutas frescas aportan agua, fibra, vitaminas y antioxidantes. Su índice glucémico varía: menor en frutos rojos y cítricos; mayor en plátano maduro, sandía o mango.',
    importance:
      'Micronutrientes, fibra, polifenoles y saciedad. Se recomienda fruta entera y moderar las de alto IG.',
    sortLabel: 'Ordenado por índice glucémico (de menor a mayor)',
  },
  {
    id: 'fibra',
    name: 'Fibra',
    emoji: '🌱',
    definition:
      'La fibra es un carbohidrato no digerible. Puede ser soluble (avena, chía, legumbres, manzana) o insoluble (salvado, verduras). La soluble forma geles que ralentizan la absorción de glucosa y alimentan la microbiota; la insoluble mejora el tránsito intestinal.',
    importance:
      'Saciedad, salud intestinal, control glucémico y diversidad de la microbiota.',
    sortLabel: 'Ordenado por fibra (g/100 g)',
  },
];

export const NUTRIENT_DATA: Record<string, NutrientAmount> = {
  // ─── PROTEÍNAS ANIMALES ───
  'pollo': { proteinG: 31, proteinQuality: 1 },
  'pavo': { proteinG: 29, proteinQuality: 1 },
  'carne-res': { proteinG: 26, proteinQuality: 0.95 },
  'cerdo': { proteinG: 27, proteinQuality: 0.95 },
  'cordero': { proteinG: 25, proteinQuality: 0.95 },
  'huevo': { proteinG: 13, proteinQuality: 1 },
  'salmon': { proteinG: 20, proteinQuality: 1, healthyFatG: 13 },
  'atun': { proteinG: 29, proteinQuality: 1, healthyFatG: 5 },
  'sardina': { proteinG: 25, proteinQuality: 1, healthyFatG: 11 },
  'trucha': { proteinG: 20, proteinQuality: 1, healthyFatG: 6 },
  'tilapia': { proteinG: 26, proteinQuality: 1 },
  'pescado-blanco': { proteinG: 20, proteinQuality: 1 },
  'camarones': { proteinG: 24, proteinQuality: 1 },
  'jamon': { proteinG: 20, proteinQuality: 0.9 },
  'chorizo': { proteinG: 24, proteinQuality: 0.9 },
  'yogur-griego': { proteinG: 10, proteinQuality: 1 },
  'yogur-natural': { proteinG: 4, proteinQuality: 1 },
  'queso': { proteinG: 25, proteinQuality: 1 },
  'queso-fresco': { proteinG: 14, proteinQuality: 1 },
  'kefir': { proteinG: 3, proteinQuality: 1 },
  // ─── PROTEÍNAS VEGETALES ───
  'tofu': { proteinG: 8, proteinQuality: 0.9, fiberG: 0.3 },
  'tempeh': { proteinG: 19, proteinQuality: 0.9, fiberG: 7 },
  'edamame': { proteinG: 11, proteinQuality: 0.9, fiberG: 5 },
  'soya': { proteinG: 18, proteinQuality: 0.9, carbComplexG: 15, fiberG: 9 },
  'lentejas': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 14, fiberG: 8 },
  'lentejas-rojas': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 14, fiberG: 8 },
  'frijoles-negros': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 15, fiberG: 8.7 },
  'frijoles-rojos': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 14, fiberG: 8 },
  'frijoles-pintos': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 16, fiberG: 9 },
  'garbanzos': { proteinG: 9, proteinQuality: 0.7, carbComplexG: 20, fiberG: 7.6 },
  'arvejas': { proteinG: 5, proteinQuality: 0.7, carbComplexG: 10, fiberG: 5 },
  'habas': { proteinG: 8, proteinQuality: 0.7, carbComplexG: 20, fiberG: 6 },
  'almendras': { proteinG: 21, proteinQuality: 0.6, healthyFatG: 49, fiberG: 12.5 },
  'nueces': { proteinG: 15, proteinQuality: 0.6, healthyFatG: 65, fiberG: 6.7 },
  'pistachos': { proteinG: 20, proteinQuality: 0.6, healthyFatG: 45, fiberG: 10 },
  'mani': { proteinG: 25, proteinQuality: 0.6, healthyFatG: 49, fiberG: 8 },
  'mantequilla-mani': { proteinG: 25, proteinQuality: 0.6, healthyFatG: 50, fiberG: 6 },
  'chia': { proteinG: 17, proteinQuality: 0.6, healthyFatG: 31, fiberG: 34 },
  'linaza': { proteinG: 18, proteinQuality: 0.6, healthyFatG: 42, fiberG: 27 },
  'quinoa': { proteinG: 14, proteinQuality: 0.8, carbComplexG: 18, fiberG: 7 },
  'avena': { proteinG: 2.5, proteinQuality: 0.7, carbComplexG: 12, fiberG: 1.7 },
  'amaranto': { proteinG: 3.8, proteinQuality: 0.8, carbComplexG: 19, fiberG: 1.6 },
  // ─── CARBOHIDRATOS COMPLEJOS ───
  'arepa-maiz': { carbComplexG: 40 },
  'arepa-yuca': { carbComplexG: 36 },
  'arepa-integral': { carbComplexG: 36 },
  'arepa-quinoa': { carbComplexG: 30 },
  'pan-masa-madre': { carbComplexG: 40 },
  'pan-pita': { carbComplexG: 45 },
  'arroz-basmati': { carbComplexG: 25 },
  'arroz-rojo': { carbComplexG: 22 },
  'trigo-sarraceno': { carbComplexG: 18 },
  'mijo': { carbComplexG: 20 },
  'espelta': { carbComplexG: 20 },
  'bulgur': { carbComplexG: 17 },
  'polenta': { carbComplexG: 22 },
  'arroz-blanco': { carbComplexG: 25 },
  'arroz-integral': { carbComplexG: 20, fiberG: 3.5 },
  'arroz-jazmin': { carbComplexG: 25 },
  'arroz-negro': { carbComplexG: 20, fiberG: 4.9 },
  'maiz': { carbComplexG: 16 },
  'arepa': { carbComplexG: 40 },
  'pan-blanco': { carbComplexG: 45 },
  'pan-integral': { carbComplexG: 35, fiberG: 7 },
  'pan-centeno': { carbComplexG: 40, fiberG: 8 },
  'pan-multigrano': { carbComplexG: 35, fiberG: 8 },
  'pasta': { carbComplexG: 22 },
  'pasta-integral': { carbComplexG: 22, fiberG: 8 },
  'tortilla-maiz': { carbComplexG: 40 },
  'cuscus': { carbComplexG: 20 },
  'cebada': { carbComplexG: 25, fiberG: 17 },
  'granola': { carbComplexG: 50 },
  'papa': { carbComplexG: 15, fiberG: 2.2 },
  'yuca': { carbComplexG: 32, fiberG: 1.8 },
  'batata': { carbComplexG: 17, fiberG: 3 },
  'batata-morada': { carbComplexG: 17, fiberG: 3 },
  'name': { carbComplexG: 23, fiberG: 4 },
  'arracacha': { carbComplexG: 19, fiberG: 2.5 },
  'malanga': { carbComplexG: 22, fiberG: 2.5 },
  'platano-maduro': { carbComplexG: 10, fiberG: 2.6 },
  'platano-verde': { carbComplexG: 20, fiberG: 2 },
  'maiz-tierno': { carbComplexG: 16, fiberG: 2.7 },
  // ─── GRASAS SALUDABLES ───
  'aguacate': { healthyFatG: 15, fiberG: 6.7 },
  'aceite-oliva': { healthyFatG: 100 },
  'aceite-aguacate': { healthyFatG: 100 },
  'aceite-canola': { healthyFatG: 93 },
  'aceite-sesamo': { healthyFatG: 100 },
  'aceite-coco': { healthyFatG: 0 },
  'semillas-girasol': { healthyFatG: 51, fiberG: 8.6 },
  'semillas-calabaza': { healthyFatG: 49, fiberG: 6 },
  'sesamo': { healthyFatG: 50, fiberG: 11.8 },
  'tahini': { healthyFatG: 53, fiberG: 9.3 },
  'aceitunas': { healthyFatG: 15, fiberG: 3.2 },
  'coco': { healthyFatG: 33, fiberG: 9 },
  'mantequilla': { healthyFatG: 0 },
  // ─── FRUTAS FRESCAS ───
  'manzana': { isFreshFruit: true, fiberG: 2.4 },
  'manzana-verde': { isFreshFruit: true, fiberG: 2.4 },
  'banano': { isFreshFruit: true, fiberG: 2.6 },
  'pera': { isFreshFruit: true, fiberG: 3.1 },
  'naranja': { isFreshFruit: true, fiberG: 2.4 },
  'mandarina': { isFreshFruit: true, fiberG: 1.8 },
  'fresa': { isFreshFruit: true, fiberG: 2.0 },
  'arandanos': { isFreshFruit: true, fiberG: 2.4 },
  'frambuesas': { isFreshFruit: true, fiberG: 6.5 },
  'mora': { isFreshFruit: true, fiberG: 5.3 },
  'uvas': { isFreshFruit: true, fiberG: 0.9 },
  'sandia': { isFreshFruit: true, fiberG: 0.4 },
  'melon': { isFreshFruit: true, fiberG: 0.9 },
  'pina': { isFreshFruit: true, fiberG: 1.4 },
  'mango': { isFreshFruit: true, fiberG: 1.6 },
  'papaya': { isFreshFruit: true, fiberG: 1.7 },
  'guayaba': { isFreshFruit: true, fiberG: 5.4 },
  'maracuya': { isFreshFruit: true, fiberG: 10.4 },
  'kiwi': { isFreshFruit: true, fiberG: 3.0 },
  'durazno': { isFreshFruit: true, fiberG: 1.5 },
  'limon': { isFreshFruit: true, fiberG: 2.8 },
  'toronja': { isFreshFruit: true, fiberG: 1.6 },
  'higo': { isFreshFruit: true, fiberG: 2.9 },
  'lulo': { isFreshFruit: true, fiberG: 1.5 },
  'granadilla': { isFreshFruit: true, fiberG: 6.0 },
  'nectarina': { isFreshFruit: true, fiberG: 1.7 },
  'albaricoque': { isFreshFruit: true, fiberG: 2.0 },
  'ciruela': { isFreshFruit: true, fiberG: 1.4 },
  'cereza': { isFreshFruit: true, fiberG: 2.1 },
  'pomelo-rojo': { isFreshFruit: true, fiberG: 1.6 },
  'curuba': { isFreshFruit: true, fiberG: 1.5 },
  'feijoa': { isFreshFruit: true, fiberG: 4.0 },
  'tomate-arbol': { isFreshFruit: true, fiberG: 1.5 },
  'chirimoya': { isFreshFruit: true, fiberG: 3.0 },
  'pitahaya': { isFreshFruit: true, fiberG: 3.0 },
  // ─── FIBRA ───
  'espinaca': { fiberG: 2.2 },
  'brocoli': { fiberG: 2.6 },
  'coliflor': { fiberG: 2 },
  'zanahoria': { fiberG: 2.8 },
  'remolacha': { fiberG: 2.8 },
  'tomate': { fiberG: 1.2 },
  'lechuga': { fiberG: 1.3 },
  'pepino': { fiberG: 0.5 },
  'cebolla': { fiberG: 1.7 },
  'pimiento': { fiberG: 1.7 },
  'col': { fiberG: 2.5 },
  'berenjena': { fiberG: 3 },
  'champinones': { fiberG: 1 },
  'kale': { fiberG: 4.1 },
  'acelga': { fiberG: 1.6 },
  'apio': { fiberG: 1.6 },
  'ejotes': { fiberG: 3.4 },
  'calabacin': { fiberG: 1 },
  'chayote': { fiberG: 1.7 },
  'alcachofa': { fiberG: 5.4 },
  'esparragos': { fiberG: 2.1 },
  'repollitos-bruselas': { fiberG: 3.8 },
};

// Fix #8a: estado del peso (crudo/en seco vs cocido) de cada alimento.
// Los valores nutricionales de NUTRIENT_DATA y ROWS están en la base que dice este mapa.
// ⚠️ Pendiente de revisión por nutricionista (#8b): validar que cada alimento esté
// en la base declarada y unificar a una base común (cocido) si hace falta.
export type WeightState = 'raw' | 'cooked';

export const WEIGHT_STATE: Record<string, WeightState> = {
  // En seco (valores nutricionales se refieren al alimento seco/crudo)
  'granola': 'raw',
  'cereal-azucarado': 'raw',
  // Cocidos (valores nutricionales se refieren al alimento ya cocido)
  'avena': 'cooked',
  'arroz-blanco': 'cooked',
  'arroz-integral': 'cooked',
  'arroz-jazmin': 'cooked',
  'arroz-negro': 'cooked',
  'arroz-basmati': 'cooked',
  'arroz-rojo': 'cooked',
  'lentejas': 'cooked',
  'lentejas-rojas': 'cooked',
  'frijoles-negros': 'cooked',
  'frijoles-rojos': 'cooked',
  'frijoles-pintos': 'cooked',
  'garbanzos': 'cooked',
  'habas': 'cooked',
  'arvejas': 'cooked',
  'pasta': 'cooked',
  'pasta-integral': 'cooked',
  'quinoa': 'cooked',
  'amaranto': 'cooked',
  'cebada': 'cooked',
  'cuscus': 'cooked',
  'papa': 'cooked',
  'batata': 'cooked',
  'batata-morada': 'cooked',
  'yuca': 'cooked',
  'name': 'cooked',
  'arracacha': 'cooked',
  'malanga': 'cooked',
  'maiz-tierno': 'cooked',
  'platano-verde': 'cooked',
};

export function getWeightState(foodId: string): WeightState | undefined {
  return WEIGHT_STATE[foodId];
}

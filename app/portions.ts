export type PortionMeta = {
  defaultG: number;
  unit: string;
  min: number;
  max: number;
  step: number;
};

export const PORTION_DEFAULTS: Record<string, PortionMeta> = {
  // Aceites y grasas (cucharada = 15 g)
  'aceite-oliva': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'aceite-coco': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'aceite-aguacate': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'aceite-canola': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'aceite-sesamo': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'mantequilla': { defaultG: 10, unit: 'cucharadita', min: 5, max: 40, step: 5 },
  'mantequilla-mani': { defaultG: 20, unit: 'cucharada', min: 10, max: 60, step: 5 },
  'tahini': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },

  // Semillas y frutos secos
  'chia': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'linaza': { defaultG: 15, unit: 'cucharada', min: 5, max: 60, step: 5 },
  'almendras': { defaultG: 30, unit: 'puñado', min: 10, max: 100, step: 5 },
  'nueces': { defaultG: 30, unit: 'puñado', min: 10, max: 100, step: 5 },
  'pistachos': { defaultG: 30, unit: 'puñado', min: 10, max: 100, step: 5 },
  'mani': { defaultG: 30, unit: 'puñado', min: 10, max: 100, step: 5 },
  'semillas-girasol': { defaultG: 20, unit: 'puñado', min: 5, max: 60, step: 5 },
  'semillas-calabaza': { defaultG: 20, unit: 'puñado', min: 5, max: 60, step: 5 },
  'sesamo': { defaultG: 10, unit: 'cucharada', min: 5, max: 40, step: 5 },

  // Huevo (unidad = 50 g)
  'huevo': { defaultG: 50, unit: 'unidad', min: 50, max: 200, step: 50 },

  // Carnes y pescados (porción = 150 g)
  'pollo': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'pavo': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'carne-res': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'cerdo': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'cordero': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'salmon': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'atun': { defaultG: 100, unit: 'porción', min: 50, max: 200, step: 25 },
  'sardina': { defaultG: 100, unit: 'porción', min: 50, max: 200, step: 25 },
  'trucha': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'tilapia': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'pescado-blanco': { defaultG: 150, unit: 'porción', min: 75, max: 300, step: 25 },
  'camarones': { defaultG: 100, unit: 'porción', min: 50, max: 200, step: 25 },
  'jamon': { defaultG: 50, unit: 'loncha', min: 20, max: 150, step: 10 },
  'chorizo': { defaultG: 80, unit: 'unidad', min: 40, max: 160, step: 20 },

  // Lácteos
  'yogur-griego': { defaultG: 150, unit: 'vaso', min: 100, max: 300, step: 25 },
  'yogur-natural': { defaultG: 150, unit: 'vaso', min: 100, max: 300, step: 25 },
  'kefir': { defaultG: 200, unit: 'vaso', min: 100, max: 400, step: 25 },
  'leche': { defaultG: 200, unit: 'vaso', min: 100, max: 400, step: 25 },
  'leche-almendra': { defaultG: 200, unit: 'vaso', min: 100, max: 400, step: 25 },
  'leche-soya': { defaultG: 200, unit: 'vaso', min: 100, max: 400, step: 25 },
  'queso': { defaultG: 30, unit: 'loncha', min: 10, max: 100, step: 5 },
  'queso-fresco': { defaultG: 60, unit: 'porción', min: 30, max: 150, step: 10 },

  // Cereales cocidos (taza = 150 g aprox)
  'arroz-blanco': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },
  'arroz-integral': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },
  'arroz-jazmin': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },
  'arroz-negro': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },
  'avena': { defaultG: 200, unit: 'taza', min: 50, max: 400, step: 25 },
  'quinoa': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },
  'pasta': { defaultG: 180, unit: 'plato', min: 80, max: 400, step: 20 },
  'pasta-integral': { defaultG: 180, unit: 'plato', min: 80, max: 400, step: 20 },
  'pan-blanco': { defaultG: 60, unit: 'rebanada', min: 30, max: 180, step: 10 },
  'pan-integral': { defaultG: 60, unit: 'rebanada', min: 30, max: 180, step: 10 },
  'pan-centeno': { defaultG: 60, unit: 'rebanada', min: 30, max: 180, step: 10 },
  'pan-multigrano': { defaultG: 60, unit: 'rebanada', min: 30, max: 180, step: 10 },
  'arepa': { defaultG: 100, unit: 'unidad', min: 50, max: 200, step: 10 },
  'tortilla-maiz': { defaultG: 60, unit: 'unidad', min: 30, max: 180, step: 10 },
  'papa': { defaultG: 150, unit: 'unidad', min: 50, max: 400, step: 25 },
  'batata': { defaultG: 150, unit: 'unidad', min: 50, max: 400, step: 25 },
  'yuca': { defaultG: 150, unit: 'porción', min: 50, max: 400, step: 25 },
  'platano-maduro': { defaultG: 120, unit: 'unidad', min: 60, max: 240, step: 10 },
  'platano-verde': { defaultG: 120, unit: 'unidad', min: 60, max: 240, step: 10 },

  // Leguminosas cocidas (taza = 180 g aprox)
  'lentejas': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'lentejas-rojas': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'frijoles-negros': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'frijoles-rojos': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'frijoles-pintos': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'garbanzos': { defaultG: 180, unit: 'taza', min: 60, max: 400, step: 20 },
  'habas': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 25 },

  // Frutas (unidad promedio)
  'manzana': { defaultG: 180, unit: 'unidad', min: 90, max: 360, step: 10 },
  'manzana-verde': { defaultG: 180, unit: 'unidad', min: 90, max: 360, step: 10 },
  'banano': { defaultG: 120, unit: 'unidad', min: 60, max: 240, step: 10 },
  'pera': { defaultG: 180, unit: 'unidad', min: 90, max: 360, step: 10 },
  'naranja': { defaultG: 180, unit: 'unidad', min: 90, max: 360, step: 10 },
  'mandarina': { defaultG: 90, unit: 'unidad', min: 45, max: 180, step: 10 },
  'fresa': { defaultG: 150, unit: 'taza', min: 50, max: 300, step: 10 },
  'arandanos': { defaultG: 100, unit: 'taza', min: 30, max: 200, step: 10 },
  'frambuesas': { defaultG: 100, unit: 'taza', min: 30, max: 200, step: 10 },
  'mora': { defaultG: 100, unit: 'taza', min: 30, max: 200, step: 10 },
  'uvas': { defaultG: 150, unit: 'taza', min: 50, max: 300, step: 10 },
  'sandia': { defaultG: 200, unit: 'tajada', min: 100, max: 500, step: 25 },
  'melon': { defaultG: 200, unit: 'tajada', min: 100, max: 500, step: 25 },
  'pina': { defaultG: 150, unit: 'rodaja', min: 50, max: 300, step: 10 },
  'mango': { defaultG: 150, unit: 'unidad', min: 75, max: 300, step: 15 },
  'papaya': { defaultG: 150, unit: 'tajada', min: 50, max: 300, step: 10 },
  'kiwi': { defaultG: 90, unit: 'unidad', min: 45, max: 180, step: 10 },
  'durazno': { defaultG: 150, unit: 'unidad', min: 75, max: 300, step: 10 },
  'limon': { defaultG: 30, unit: 'unidad', min: 10, max: 90, step: 5 },
  'toronja': { defaultG: 200, unit: 'unidad', min: 100, max: 400, step: 10 },
  'higo': { defaultG: 60, unit: 'unidad', min: 30, max: 180, step: 10 },

  // Verduras (porción = 100-150 g)
  'brocoli': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 10 },
  'espinaca': { defaultG: 100, unit: 'puñado', min: 30, max: 300, step: 10 },
  'tomate': { defaultG: 150, unit: 'unidad', min: 50, max: 300, step: 10 },
  'zanahoria': { defaultG: 100, unit: 'unidad', min: 30, max: 300, step: 10 },
  'cebolla': { defaultG: 100, unit: 'unidad', min: 30, max: 300, step: 10 },
  'pimiento': { defaultG: 120, unit: 'unidad', min: 40, max: 300, step: 10 },
  'lechuga': { defaultG: 80, unit: 'puñado', min: 20, max: 200, step: 10 },
  'pepino': { defaultG: 150, unit: 'unidad', min: 50, max: 300, step: 10 },
  'coliflor': { defaultG: 150, unit: 'taza', min: 50, max: 400, step: 10 },
  'col': { defaultG: 100, unit: 'taza', min: 30, max: 300, step: 10 },
  'berenjena': { defaultG: 150, unit: 'unidad', min: 50, max: 300, step: 10 },
  'champinones': { defaultG: 100, unit: 'taza', min: 30, max: 300, step: 10 },
  'kale': { defaultG: 80, unit: 'puñado', min: 20, max: 200, step: 10 },
  'acelga': { defaultG: 100, unit: 'taza', min: 30, max: 300, step: 10 },
  'calabacin': { defaultG: 150, unit: 'unidad', min: 50, max: 300, step: 10 },
  'ejotes': { defaultG: 150, unit: 'taza', min: 50, max: 300, step: 10 },
  'esparragos': { defaultG: 100, unit: 'puñado', min: 30, max: 300, step: 10 },
  'alcachofa': { defaultG: 150, unit: 'unidad', min: 50, max: 300, step: 10 },
};

export function getPortionMeta(foodId: string): PortionMeta {
  return PORTION_DEFAULTS[foodId] || { defaultG: 100, unit: 'g', min: 30, max: 300, step: 10 };
}

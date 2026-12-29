export type ExtraMol = {
  gi: number;
  carbs: number;
  type: 'carb' | 'protein' | 'fat' | 'fiber' | 'veggie' | 'fruit' | 'drink' | 'ultra';
  tags: string[];
};

export const EXTRA_MOLECULAR: Record<string, ExtraMol> = {
  'arepa-maiz': { gi: 65, carbs: 45, type: 'carb', tags: ['fibra'] },
  'arepa-yuca': { gi: 60, carbs: 40, type: 'carb', tags: ['fibra'] },
  'arepa-integral': { gi: 55, carbs: 40, type: 'carb', tags: ['fibra'] },
  'arepa-quinoa': { gi: 50, carbs: 35, type: 'carb', tags: ['proteina', 'fibra'] },
  'pan-masa-madre': { gi: 48, carbs: 45, type: 'carb', tags: ['fibra', 'probióticos'] },
  'pan-pita': { gi: 60, carbs: 50, type: 'carb', tags: ['fibra'] },
  'arroz-basmati': { gi: 58, carbs: 28, type: 'carb', tags: [] },
  'arroz-rojo': { gi: 45, carbs: 24, type: 'carb', tags: ['fibra', 'antocianinas'] },
  'trigo-sarraceno': { gi: 40, carbs: 20, type: 'carb', tags: ['fibra', 'proteina'] },
  'mijo': { gi: 50, carbs: 23, type: 'carb', tags: ['fibra', 'magnesio'] },
  'espelta': { gi: 45, carbs: 22, type: 'carb', tags: ['fibra', 'proteina'] },
  'bulgur': { gi: 48, carbs: 19, type: 'carb', tags: ['fibra'] },
  'polenta': { gi: 55, carbs: 25, type: 'carb', tags: [] },
  'aceite-aguacate': { gi: 0, carbs: 0, type: 'fat', tags: ['grasa-saludable', 'vitamina-e'] },
  'aceite-canola': { gi: 0, carbs: 0, type: 'fat', tags: ['grasa-saludable', 'omega-3'] },
  'aceite-sesamo': { gi: 0, carbs: 0, type: 'fat', tags: ['grasa-saludable', 'vitamina-e'] },
  'semillas-girasol': { gi: 15, carbs: 20, type: 'fat', tags: ['grasa-saludable', 'vitamina-e', 'magnesio'] },
  'semillas-calabaza': { gi: 15, carbs: 11, type: 'fat', tags: ['grasa-saludable', 'magnesio', 'zinc'] },
  'sesamo': { gi: 15, carbs: 23, type: 'fat', tags: ['grasa-saludable', 'calcio'] },
  'tahini': { gi: 10, carbs: 21, type: 'fat', tags: ['grasa-saludable', 'calcio'] },
  'nectarina': { gi: 43, carbs: 10, type: 'fruit', tags: ['fibra', 'vitamina-c'] },
  'albaricoque': { gi: 34, carbs: 11, type: 'fruit', tags: ['fibra', 'vitamina-c'] },
  'ciruela': { gi: 39, carbs: 11, type: 'fruit', tags: ['fibra', 'polifenoles'] },
  'cereza': { gi: 22, carbs: 16, type: 'fruit', tags: ['antocianinas', 'fibra'] },
  'pomelo-rojo': { gi: 25, carbs: 9, type: 'fruit', tags: ['vitamina-c', 'licopeno'] },
  'curuba': { gi: 30, carbs: 11, type: 'fruit', tags: ['fibra', 'vitamina-c'] },
  'feijoa': { gi: 30, carbs: 12, type: 'fruit', tags: ['fibra', 'vitamina-c'] },
  'tomate-arbol': { gi: 30, carbs: 10, type: 'fruit', tags: ['fibra', 'licopeno'] },
  'chirimoya': { gi: 50, carbs: 20, type: 'fruit', tags: ['fibra', 'potasio'] },
  'pitahaya': { gi: 35, carbs: 13, type: 'fruit', tags: ['fibra', 'antocianinas'] },
};

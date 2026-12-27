export type FoodType = 'carb' | 'protein' | 'fat' | 'fiber' | 'veggie' | 'fruit' | 'drink' | 'ultra';
export type BestTime = 'morning' | 'midday' | 'evening' | 'anytime' | 'avoid';
export type BioTag =
  | 'proteina' | 'fibra' | 'grasa-saludable' | 'omega-3' | 'vitamina-c'
  | 'hierro' | 'magnesio' | 'polifenoles' | 'probióticos' | 'sulforafano'
  | 'beta-glucanos' | 'antocianinas' | 'licopeno' | 'calcio' | 'vitamina-e'
  | 'potasio' | 'azucar-libre'
  | 'vitamina-d' | 'vitamina-b12' | 'folato' | 'zinc' | 'selenio' | 'colina' | 'yodo';

export type MolecularData = {
  gi: number;
  carbs: number;
  type: FoodType;
  synergies?: string[];
  inhibitors?: string[];
  hack?: string;
  tags: BioTag[];
};

type Row = [string, number, number, FoodType, string, string, string];
type MolCore = Omit<MolecularData, 'tags'>;

const ROWS: Row[] = [
  // ─── PROTEÍNAS ───
  ['pollo', 0, 0, 'protein', '', '', 'Marina con limón o yogur antes de cocinar: reduce compuestos de Maillard.'],
  ['pavo', 0, 0, 'protein', '', '', 'Cocina a baja temperatura para mantener la jugosidad.'],
  ['carne-res', 0, 0, 'protein', '', '', 'Deja reposar la carne 5 min tras cocinarla: redistribuye los jugos.'],
  ['cerdo', 0, 0, 'protein', '', '', 'Cocina a temperatura segura (≥63°C) y deja reposar.'],
  ['cordero', 0, 0, 'protein', '', '', 'Marina con romero: reduce la oxidación de grasas al asar.'],
  ['huevo', 0, 1, 'protein', '', '', 'Yema algo líquida: conserva colina y luteína.'],
  ['salmon', 0, 0, 'protein', '', '', 'Hornea a baja temperatura: conserva los omega-3 sin oxidar.'],
  ['atun', 0, 0, 'protein', '', '', 'Prefiere al natural en agua antes que en aceite refinado.'],
  ['sardina', 0, 0, 'protein', 'Vitamina D|Calcio', '', 'Come las espinas: aportan calcio biodisponible.'],
  ['trucha', 0, 0, 'protein', '', '', 'Cocina al vapor o al horno: preserva EPA/DHA.'],
  ['tilapia', 0, 0, 'protein', '', '', 'Cocción corta: la proteína se mantiene tierna.'],
  ['pescado-blanco', 0, 0, 'protein', '', '', 'Cocina al vapor: la proteína se mantiene magra.'],
  ['camarones', 0, 0, 'protein', '', '', 'Cocción muy corta (2-3 min).'],
  ['jamon', 0, 1, 'protein', '', '', 'Enjuaga si es muy salado: reduce sodio superficial.'],
  ['chorizo', 0, 2, 'protein', '', '', 'Cocínalo y escurre la grasa antes de consumirlo.'],
  ['yogur-griego', 11, 4, 'protein', '', '', 'Elige sin azúcar añadido.'],
  ['yogur-natural', 35, 5, 'protein', '', '', 'Prefiere el natural sin azúcar.'],
  ['queso', 0, 1, 'fat', '', '', 'Rállalo fino: aumenta la sensación en el paladar.'],
  ['queso-fresco', 0, 3, 'protein', '', '', 'Combínalo con tomate y aceite de oliva.'],
  ['kefir', 10, 4, 'protein', '', '', 'Consúmelo en ayunas: los probióticos llegan mejor al intestino.'],
  ['tofu', 15, 2, 'protein', '', '', 'Prensa el tofu 15 min: absorbe mejor los sabores.'],
  ['tempeh', 15, 9, 'protein', '', '', 'Al vapor antes de saltear: reduce el sabor amargo.'],
  ['edamame', 18, 9, 'protein', '', '', 'Cocina al vapor y sazona con sal marina y limón.'],

  // ─── GRASAS Y SEMILLAS ───
  ['aguacate', 15, 9, 'fat', 'Aceite de oliva|Limón', '', 'Añádelo al final, sin cocinar: conserva sus ácidos grasos.'],
  ['aceite-oliva', 0, 0, 'fat', 'Tomate|Verduras', '', 'En crudo conserva más polifenoles; si cocinas, que no humee.'],
  ['aceite-coco', 0, 0, 'fat', '', '', 'Usa cantidades pequeñas: es grasa saturada.'],
  ['almendras', 15, 22, 'fat', 'Manzana|Yogur griego', '', 'Remojadas 8 h son más digestivas.'],
  ['nueces', 15, 14, 'fat', 'Manzana|Avena', '', 'Guárdalas en nevera: los omega-3 se oxidan con el calor.'],
  ['mani', 14, 16, 'fat', 'Manzana|Avena', '', 'Tostadas ligeramente mejoran su aroma sin añadir azúcar.'],
  ['mantequilla-mani', 14, 20, 'fat', '', '', 'Elige sin azúcar añadido: solo maní y sal.'],
  ['pistachos', 15, 28, 'fat', '', '', 'Con cáscara: comes más lento y sacia más.'],
  ['aceitunas', 15, 6, 'fat', 'Ensalada|Huevo', '', 'Enjuágalas si vienen en salmuera para reducir sodio.'],
  ['coco', 45, 15, 'fat', '', '', 'Su grasa y fibra ralentizan el vaciamiento gástrico.'],
  ['mantequilla', 0, 1, 'fat', '', '', 'Pequeñas porciones: es grasa saturada.'],
  ['chia', 1, 42, 'fiber', 'Líquidos|Limón', '', 'Remoja 15 min antes: el gel ralentiza la absorción de glucosa.'],
  ['linaza', 1, 29, 'fiber', 'Yogur griego|Avena', '', 'Muele las semillas justo antes de consumir.'],

  // ─── CARBOHIDRATOS ───
  ['arroz-blanco', 73, 28, 'carb', '', '', 'Enfría el arroz 12 h tras cocerlo: forma almidón resistente y baja el pico.'],
  ['arroz-integral', 50, 23, 'carb', '', '', 'Cocina con un poco más de agua y deja reposar 10 min.'],
  ['arroz-jazmin', 68, 28, 'carb', '', '', 'Enfríalo tras cocerlo: aumenta el almidón resistente.'],
  ['arroz-negro', 45, 24, 'carb', '', '', 'Remoja 4 h antes: reduce fitatos y mejora la digestión.'],
  ['avena', 55, 60, 'carb', 'Canela|Yogur griego', '', 'Deja reposar 10 min tras cocer: los beta-glucanos espesan.'],
  ['quinoa', 53, 21, 'carb', '', '', 'Enjuaga bien antes: retira saponinas amargas.'],
  ['maiz', 52, 19, 'carb', '', '', 'Nixtamalizar con cal mejora la niacina y modera el IG.'],
  ['arepa', 65, 45, 'carb', '', '', 'Acompáñala con proteína y grasa: el IG baja a la mitad.'],
  ['pan-blanco', 75, 49, 'carb', '', '', 'Tostar reduce ligeramente la disponibilidad del almidón.'],
  ['pan-integral', 51, 41, 'carb', '', '', 'Elige masa madre o granos enteros visibles.'],
  ['pan-centeno', 50, 48, 'carb', '', '', 'Su fibra y beta-glucanos ralentizan la absorción.'],
  ['pan-multigrano', 45, 43, 'carb', '', '', 'Cuanto más grano entero visible, mejor.'],
  ['pasta', 49, 25, 'carb', '', '', 'Al dente y enfriada: el almidón retrógrado reduce el pico.'],
  ['pasta-integral', 40, 25, 'carb', '', '', 'Al dente siempre: cada minuto extra sube el IG.'],
  ['tortilla-maiz', 52, 45, 'carb', '', '', 'La nixtamalización mejora el perfil nutricional.'],
  ['cuscus', 65, 23, 'carb', '', '', 'Acompáñalo con proteína y grasa para moderar el pico.'],
  ['cebada', 28, 28, 'carb', '', '', 'Rica en beta-glucanos: úsala como arroz.'],
  ['amaranto', 35, 65, 'carb', '', '', 'Tuesta ligeramente antes de cocer: mejora el aroma.'],
  ['granola', 60, 64, 'carb', '', '', 'Revisa la etiqueta: elige sin azúcar añadido.'],
  ['cereal-azucarado', 80, 80, 'ultra', '', '', 'Si lo consumes, añade proteína y grasa para amortiguar.'],
  ['papa', 78, 17, 'carb', '', '', 'Cocina y enfría 12 h: el almidón resistente reduce el pico hasta 25%.'],
  ['yuca', 55, 38, 'carb', '', '', 'Cocina y enfría: forma almidón resistente.'],
  ['batata', 61, 20, 'carb', 'Aceite de oliva', '', 'Asada con grasa: absorbe mejor el betacaroteno.'],
  ['batata-morada', 55, 20, 'carb', 'Aceite de oliva', '', 'Sus antocianinas se conservan mejor al vapor.'],
  ['name', 50, 27, 'carb', '', '', 'Similar a la yuca: cuece y enfría para almidón resistente.'],
  ['arracacha', 55, 22, 'carb', '', '', 'Cocínala con grasa para absorber carotenoides.'],
  ['malanga', 55, 26, 'carb', '', '', 'Cuece y enfría: aumenta el almidón resistente.'],
  ['platano-maduro', 51, 23, 'fruit', '', '', 'Cuanto más verde, más almidón resistente y menor pico.'],
  ['platano-verde', 40, 22, 'carb', '', '', 'Hervido y enfriado conserva más almidón resistente que frito.'],
  ['maiz-tierno', 55, 19, 'carb', '', '', 'Acompáñalo con proteína y grasa: modera el IG.'],

  // ─── LEGUMINOSAS ───
  ['frijoles-negros', 30, 24, 'carb', 'Limón|Pimiento', '', 'Remoja 8 h y cocina a presión: reduce oligosacáridos.'],
  ['frijoles-rojos', 28, 22, 'carb', 'Limón|Pimiento', '', 'Cuece con laurel y comino: mejora la digestión.'],
  ['frijoles-pintos', 30, 25, 'carb', 'Limón|Pimiento', '', 'Remoja 8 h antes: reduce antinutrientes.'],
  ['lentejas', 32, 20, 'carb', 'Limón|Pimiento', '', 'Remoja 8 h y cocina con laurel: mejor digestión.'],
  ['lentejas-rojas', 26, 20, 'carb', '', '', 'Se deshacen rápido: ideal para cremas.'],
  ['garbanzos', 28, 27, 'carb', 'Limón|Aceite de oliva', '', 'El hummus frío tiene menor IG que los garbanzos calientes.'],
  ['arvejas', 48, 14, 'carb', '', '', 'Acompáñalas con proteína y grasa: modera el IG.'],
  ['habas', 55, 26, 'carb', '', '', 'Cocínalas con comino: mejora la digestión.'],
  ['soya', 18, 30, 'carb', '', '', 'Su proteína y fibra moderan la respuesta glucémica.'],

  // ─── FRUTAS ───
  ['manzana', 36, 14, 'fruit', 'Canela|Almendras', '', 'Con cáscara: la pectina está sobre todo ahí.'],
  ['manzana-verde', 35, 14, 'fruit', 'Canela|Almendras', '', 'Con cáscara: la pectina modera la glucosa.'],
  ['banano', 51, 23, 'fruit', '', '', 'Combínalo con proteína o grasa: modera el pico.'],
  ['pera', 38, 15, 'fruit', 'Canela', '', 'Con cáscara: la pectina enlentece la absorción.'],
  ['naranja', 43, 12, 'fruit', '', '', 'La fruta entera impacta menos que el jugo.'],
  ['mandarina', 42, 13, 'fruit', '', '', 'La fibra de la pulpa ralentiza la absorción.'],
  ['fresa', 40, 8, 'fruit', 'Yogur griego', '', 'Sus antocianinas mejoran la sensibilidad a la insulina.'],
  ['arandanos', 53, 14, 'fruit', 'Yogur griego', '', 'Sus antocianinas mejoran la sensibilidad a la insulina.'],
  ['frambuesas', 32, 12, 'fruit', 'Yogur griego', '', 'Muy alta en fibra: ralentiza la absorción.'],
  ['mora', 25, 10, 'fruit', 'Yogur griego', '', 'Sus antocianinas mejoran la sensibilidad a la insulina.'],
  ['uvas', 53, 18, 'fruit', 'Queso|Nueces', '', 'Con proteína o grasa se modera el pico.'],
  ['sandia', 72, 8, 'fruit', '', '', 'Baja carga glucémica por su alto contenido de agua.'],
  ['melon', 65, 8, 'fruit', '', '', 'Acompáñalo con proteína: modera el pico.'],
  ['pina', 59, 13, 'fruit', 'Yogur griego', '', 'La bromelina mejora la digestión de proteínas.'],
  ['mango', 51, 15, 'fruit', 'Yogur griego|Chía', '', 'Grasa y proteína ralentizan la absorción de fructosa.'],
  ['papaya', 60, 11, 'fruit', 'Limón', '', 'La papaína facilita la digestión de proteínas.'],
  ['guayaba', 32, 14, 'fruit', '', '', 'Su fibra y vitamina C reducen el estrés oxidativo.'],
  ['maracuya', 30, 23, 'fruit', 'Yogur griego', '', 'Su fibra ralentiza la absorción de azúcares.'],
  ['kiwi', 50, 15, 'fruit', 'Yogur griego', '', 'Su fibra y actinidina favorecen la digestión.'],
  ['durazno', 42, 10, 'fruit', 'Yogur griego', '', 'Su fibra ralentiza la absorción de azúcares.'],
  ['limon', 20, 9, 'fruit', '', '', 'El ácido cítrico reduce el IG de las comidas.'],
  ['toronja', 25, 9, 'fruit', '', '', 'Su fibra ralentiza la absorción de azúcares.'],
  ['higo', 51, 19, 'fruit', 'Queso|Nueces', '', 'Su fibra ralentiza la absorción de azúcares.'],
  ['lulo', 30, 11, 'fruit', '', '', 'Su fibra y acidez moderan la respuesta glucémica.'],
  ['granadilla', 35, 13, 'fruit', 'Yogur griego', '', 'La fibra de las semillas ralentiza la absorción.'],

  // ─── VERDURAS ───
  ['remolacha', 64, 8, 'veggie', 'Aceite de oliva', '', 'Cruda rallada o al vapor: conserva nitratos.'],
  ['ahuyama', 51, 7, 'veggie', 'Aceite de oliva', '', 'Con grasa se absorbe mejor el betacaroteno.'],
  ['zanahoria', 39, 8, 'veggie', 'Aceite de oliva', '', 'Cocida con grasa mejora la absorción del betacaroteno.'],
  ['espinaca', 15, 2, 'veggie', 'Vitamina C (limón, pimiento)|Aceite de oliva', 'Té negro (taninos)', 'Añade limón: la vitamina C duplica la absorción de hierro no hemo.'],
  ['brocoli', 15, 4, 'veggie', '', '', 'Al vapor 4-5 min: conserva sulforafano.'],
  ['tomate', 15, 4, 'veggie', 'Aceite de oliva', '', 'Cocínalo: el licopeno se potencia con calor y grasa.'],
  ['kale', 15, 4, 'veggie', 'Aceite de oliva|Limón', '', 'Masajea con aceite y limón: ablanda la fibra.'],
  ['coliflor', 15, 5, 'veggie', '', '', 'Al vapor 5 min: conserva glucosinolatos.'],
  ['alcachofa', 20, 11, 'veggie', 'Limón|Aceite de oliva', '', 'Al vapor y con limón: la cinarina se preserva.'],

  // ─── BEBIDAS ───
  ['agua', 0, 0, 'drink', '', '', 'La hidratación adecuada mejora la sensibilidad a la insulina.'],
  ['te-verde', 0, 0, 'drink', 'Limón', '', 'Sin azúcar: las catequinas mejoran la oxidación de grasas.'],
  ['cafe', 0, 0, 'drink', 'Canela', '', 'Sin azúcar: los polifenoles mejoran la insulina.'],
  ['jugo-naranja', 50, 10, 'drink', '', '', 'Sin la matriz fibrosa, la fructosa llega rápido al hígado.'],
  ['refresco', 65, 10, 'ultra', '', '', 'La fructosa líquida estimula la grasa hepática.'],
  ['cerveza', 89, 4, 'ultra', '', '', 'El alcohol altera el metabolismo hepático de la glucosa.'],
  ['leche', 39, 5, 'drink', 'Café', '', 'La proteína y grasa ralentizan la absorción de lactosa.'],
  ['leche-almendra', 25, 1, 'drink', '', '', 'Elige sin azúcar añadido.'],
  ['leche-soya', 30, 3, 'drink', '', '', 'Proteína vegetal completa y baja en carbohidratos.'],

  // ─── ULTRAPROCESADOS ───
  ['dulces', 80, 90, 'ultra', '', '', 'Evítalos: el azúcar libre activa la vía de recompensa dopaminérgica.'],
  ['papas-fritas', 75, 53, 'ultra', '', '', 'La fritura añade grasas trans y compuestos proinflamatorios.'],
  ['comida-rapida', 66, 30, 'ultra', '', '', 'El exceso de grasa saturada y azúcar afecta la insulina.'],
  ['helado', 61, 24, 'ultra', '', '', 'El azúcar libre y la grasa saturada afectan el metabolismo.'],
  ['chocolate', 40, 60, 'ultra', '', '', 'Cuanto más cacao y menos azúcar, mejor.'],
  ['pastel', 70, 55, 'ultra', '', '', 'El azúcar añadido favorece el almacenamiento de grasa.'],
];

// ─── TAGS POR BIOACTIVO ───
const TAG_OVERRIDES: Record<string, BioTag[]> = {
  // Pescados y mariscos
  'salmon': ['omega-3', 'proteina', 'vitamina-d', 'colina', 'selenio'],
  'sardina': ['omega-3', 'calcio', 'proteina', 'vitamina-d', 'vitamina-b12', 'selenio', 'yodo'],
  'trucha': ['omega-3', 'proteina', 'vitamina-d'],
  'atun': ['omega-3', 'proteina', 'vitamina-b12', 'selenio', 'yodo'],
  'pescado-blanco': ['proteina', 'vitamina-b12', 'yodo'],
  'camarones': ['proteina', 'selenio', 'yodo'],
  'tilapia': ['proteina'],
  // Carnes
  'carne-res': ['proteina', 'hierro', 'vitamina-b12', 'zinc'],
  'cerdo': ['proteina', 'hierro', 'vitamina-b12', 'zinc'],
  'cordero': ['proteina', 'hierro', 'vitamina-b12', 'zinc'],
  'pollo': ['proteina', 'selenio', 'colina'],
  'pavo': ['proteina', 'selenio', 'zinc'],
  'huevo': ['proteina', 'grasa-saludable', 'vitamina-d', 'vitamina-b12', 'zinc', 'selenio', 'colina', 'yodo'],
  // Lácteos
  'yogur-griego': ['proteina', 'probióticos', 'calcio', 'vitamina-b12', 'yodo'],
  'yogur-natural': ['proteina', 'probióticos', 'calcio', 'vitamina-b12', 'yodo'],
  'kefir': ['proteina', 'probióticos', 'calcio', 'vitamina-b12'],
  'queso': ['calcio', 'proteina', 'vitamina-b12'],
  'queso-fresco': ['calcio', 'proteina', 'vitamina-b12'],
  'leche': ['calcio', 'proteina', 'vitamina-b12', 'yodo'],
  // Vegetales
  'espinaca': ['hierro', 'magnesio', 'fibra', 'vitamina-c', 'folato'],
  'acelga': ['hierro', 'magnesio', 'fibra', 'vitamina-c', 'folato'],
  'kale': ['calcio', 'sulforafano', 'fibra', 'vitamina-c', 'folato'],
  'brocoli': ['sulforafano', 'fibra', 'vitamina-c', 'folato'],
  'col': ['sulforafano', 'fibra', 'vitamina-c'],
  'coliflor': ['sulforafano', 'fibra', 'vitamina-c'],
  'repollitos-bruselas': ['sulforafano', 'fibra', 'vitamina-c'],
  'esparragos': ['fibra', 'folato', 'vitamina-c'],
  'tomate': ['licopeno', 'vitamina-c', 'potasio'],
  'sandia': ['licopeno', 'vitamina-c', 'potasio'],
  'pimiento': ['vitamina-c', 'polifenoles'],
  'pimiento-rojo': ['vitamina-c', 'licopeno'],
  'remolacha': ['folato', 'potasio', 'fibra'],
  'ahuyama': ['vitamina-c', 'potasio', 'fibra'],
  'zanahoria': ['vitamina-c', 'fibra'],
  // Legumbres
  'lentejas': ['hierro', 'fibra', 'proteina', 'folato', 'potasio'],
  'lentejas-rojas': ['hierro', 'fibra', 'proteina', 'folato', 'potasio'],
  'frijoles-negros': ['fibra', 'proteina', 'hierro', 'folato', 'magnesio'],
  'frijoles-rojos': ['fibra', 'proteina', 'hierro', 'folato', 'magnesio'],
  'frijoles-pintos': ['fibra', 'proteina', 'hierro', 'folato'],
  'garbanzos': ['fibra', 'proteina', 'hierro', 'folato', 'colina', 'zinc'],
  'arvejas': ['proteina', 'fibra', 'folato'],
  'habas': ['proteina', 'fibra', 'folato'],
  'soya': ['proteina', 'fibra', 'colina', 'calcio'],
  'tofu': ['proteina', 'calcio', 'hierro'],
  'tempeh': ['proteina', 'probióticos', 'fibra'],
  'edamame': ['proteina', 'fibra', 'magnesio', 'folato'],
  // Frutas
  'manzana': ['fibra', 'polifenoles'],
  'manzana-verde': ['fibra', 'polifenoles'],
  'pera': ['fibra'],
  'platano-maduro': ['potasio', 'fibra'],
  'platano-verde': ['fibra', 'potasio'],
  'banano': ['potasio', 'fibra'],
  'naranja': ['vitamina-c', 'fibra', 'folato', 'potasio'],
  'mandarina': ['vitamina-c', 'fibra'],
  'limon': ['vitamina-c'],
  'kiwi': ['vitamina-c', 'fibra', 'potasio'],
  'guayaba': ['vitamina-c', 'fibra', 'potasio'],
  'papaya': ['vitamina-c', 'fibra', 'folato'],
  'mango': ['vitamina-c', 'fibra', 'folato'],
  'pina': ['vitamina-c', 'fibra'],
  'maracuya': ['fibra', 'vitamina-c', 'potasio'],
  'granadilla': ['fibra', 'magnesio', 'potasio'],
  'arandanos': ['antocianinas', 'polifenoles', 'vitamina-c'],
  'frambuesas': ['antocianinas', 'fibra', 'polifenoles', 'vitamina-c'],
  'mora': ['antocianinas', 'polifenoles', 'vitamina-c'],
  'fresa': ['antocianinas', 'polifenoles', 'vitamina-c'],
  'uvas': ['polifenoles', 'antocianinas'],
  'aguacate': ['grasa-saludable', 'potasio', 'fibra', 'folato'],
  // Frutos secos y semillas
  'nueces': ['omega-3', 'polifenoles', 'grasa-saludable', 'selenio', 'magnesio'],
  'almendras': ['grasa-saludable', 'magnesio', 'vitamina-e', 'proteina', 'zinc', 'calcio'],
  'pistachos': ['grasa-saludable', 'proteina', 'potasio'],
  'mani': ['grasa-saludable', 'proteina', 'magnesio'],
  'mantequilla-mani': ['grasa-saludable', 'proteina'],
  'chia': ['omega-3', 'fibra', 'grasa-saludable', 'calcio', 'magnesio'],
  'linaza': ['omega-3', 'fibra', 'polifenoles'],
  'aceite-oliva': ['grasa-saludable', 'polifenoles', 'vitamina-e'],
  'aceitunas': ['grasa-saludable', 'polifenoles'],
  'coco': ['grasa-saludable', 'fibra'],
  // Cereales
  'avena': ['beta-glucanos', 'fibra', 'magnesio', 'proteina'],
  'cebada': ['beta-glucanos', 'fibra', 'magnesio'],
  'quinoa': ['proteina', 'fibra', 'magnesio', 'hierro', 'folato'],
  'amaranto': ['proteina', 'fibra', 'magnesio', 'hierro'],
  'arroz-integral': ['fibra', 'magnesio', 'selenio'],
  'arroz-negro': ['antocianinas', 'fibra', 'magnesio'],
  'arroz-blanco': ['selenio'],
  // Bebidas y otros
  'cafe': ['polifenoles'],
  'te-verde': ['polifenoles'],
  'chocolate': ['polifenoles', 'magnesio', 'hierro'],
};

const TAG_RULES: Record<FoodType, BioTag[]> = {
  protein: ['proteina'],
  fat: ['grasa-saludable'],
  fiber: ['fibra'],
  veggie: ['fibra'],
  fruit: ['fibra', 'vitamina-c'],
  carb: [],
  drink: [],
  ultra: ['azucar-libre'],
};

function getTags(id: string, type: FoodType): BioTag[] {
  const base = new Set<BioTag>(TAG_RULES[type] || []);
  const over = TAG_OVERRIDES[id] || [];
  for (const t of over) base.add(t);
  return Array.from(base);
}

const MOLECULAR: Record<string, MolCore> = {};
for (const [id, gi, carbs, type, syn, inh, hack] of ROWS) {
  MOLECULAR[id] = {
    gi,
    carbs,
    type,
    synergies: syn ? syn.split('|').filter(Boolean) : undefined,
    inhibitors: inh ? inh.split('|').filter(Boolean) : undefined,
    hack: hack || undefined,
  };
}

export function getMolecular(foodId: string, semaforo: string): MolecularData {
  if (MOLECULAR[foodId]) {
    return { ...MOLECULAR[foodId], tags: getTags(foodId, MOLECULAR[foodId].type) };
  }
  const type: FoodType = semaforo === 'verde' ? 'veggie' : semaforo === 'amarillo' ? 'carb' : 'ultra';
  const base: MolCore = {
    gi: semaforo === 'verde' ? 15 : semaforo === 'amarillo' ? 55 : 75,
    carbs: semaforo === 'verde' ? 3 : semaforo === 'amarillo' ? 20 : 40,
    type,
  };
  return { ...base, tags: getTags(foodId, type) };
}

// ─── BALANCE DEL PLATO ───
export type PlateBalance = {
  hasProtein: boolean;
  hasFat: boolean;
  hasFiber: boolean;
  hasCarb: boolean;
  balanced: boolean;
  bufferCount: number;
};

export function plateBalance(types: FoodType[]): PlateBalance {
  const hasProtein = types.includes('protein');
  const hasFat = types.includes('fat');
  const hasFiber = types.includes('fiber') || types.includes('veggie') || types.includes('fruit');
  const hasCarb = types.includes('carb') || types.includes('fruit') || types.includes('ultra');
  const bufferCount = [hasProtein, hasFat, hasFiber].filter(Boolean).length;
  return { hasProtein, hasFat, hasFiber, hasCarb, balanced: hasProtein && hasFat && hasFiber, bufferCount };
}

// ─── CRONONUTRICIÓN ───
export type BestTimeInfo = { time: BestTime; label: string; message: string };

export function getBestTime(type: FoodType, gi: number, semaforo: string): BestTimeInfo {
  if (semaforo === 'rojo' || type === 'ultra') {
    return {
      time: 'avoid',
      label: 'Evitar o moderar',
      message: 'Los ultraprocesados y azúcares libres disparan la insulina a cualquier hora. Si los consumes, que sea después de una comida con proteína y fibra, nunca en ayunas.',
    };
  }
  if (type === 'carb') {
    if (gi > 60) {
      return {
        time: 'midday',
        label: 'Almuerzo / Mediodía',
        message: 'Los carbohidratos altos en IG se toleran mejor al mediodía, cuando la sensibilidad a la insulina es mayor. Evítalos solos por la noche.',
      };
    }
    return {
      time: 'midday',
      label: 'Almuerzo / Desayuno',
      message: 'Los carbohidratos moderados funcionan bien con la comida principal. Combínalos con proteína y grasa para aplanar el pico.',
    };
  }
  if (type === 'fruit') {
    if (gi > 55) {
      return {
        time: 'morning',
        label: 'Mañana (con proteína)',
        message: 'Frutas dulces como esta funcionan mejor en la mañana, acompañadas de proteína o grasa para aplanar el pico.',
      };
    }
    return {
      time: 'anytime',
      label: 'Cualquier hora',
      message: 'Fruta de bajo IG: puedes tomarla a cualquier hora, incluso como postre o merienda.',
    };
  }
  if (type === 'protein' || type === 'fat' || type === 'veggie' || type === 'fiber') {
    return {
      time: 'anytime',
      label: 'Cualquier hora',
      message: 'Proteínas, grasas saludables y vegetales se toleran bien a cualquier hora. Son la base para estabilizar la glucosa.',
    };
  }
  return {
    time: 'anytime',
    label: 'Cualquier hora',
    message: 'Bebida sin impacto glucémico relevante.',
  };
}

// ─── PUNTUACIÓN MOLECULAR ───
export type ScoreBreakdown = { label: string; score: number; max: number; hint: string };
export type PlateScore = { total: number; label: string; breakdown: ScoreBreakdown[] };

type ScoreInput = {
  id: string;
  type: FoodType;
  gi: number;
  carbs: number;
  portion: number;
  semaforo: string;
  tags: BioTag[];
};

export function computePlateScore(items: ScoreInput[]): PlateScore {
  const breakdown: ScoreBreakdown[] = [];

  // 1. Proteína (25 pts)
  const hasProtein = items.some((i) => i.type === 'protein' || i.tags.includes('proteina'));
  const proteinScore = hasProtein ? 25 : 0;
  breakdown.push({
    label: 'Proteína',
    score: proteinScore,
    max: 25,
    hint: hasProtein ? 'Presente: ralentiza el vaciamiento gástrico.' : 'Añade proteína (huevo, pollo, tofu, legumbres).',
  });

  // 2. Grasa saludable (20 pts)
  const hasFat = items.some((i) => i.type === 'fat' || i.tags.includes('grasa-saludable'));
  const fatScore = hasFat ? 20 : 0;
  breakdown.push({
    label: 'Grasa saludable',
    score: fatScore,
    max: 20,
    hint: hasFat ? 'Presente: estimula GLP-1 y frena el vaciamiento.' : 'Añade aguacate, aceite de oliva, frutos secos o semillas.',
  });

  // 3. Fibra (20 pts)
  const hasFiber = items.some((i) => i.type === 'fiber' || i.type === 'veggie' || i.tags.includes('fibra'));
  const fiberScore = hasFiber ? 20 : 0;
  breakdown.push({
    label: 'Fibra',
    score: fiberScore,
    max: 20,
    hint: hasFiber ? 'Presente: forma un gel que ralentiza la absorción.' : 'Añade vegetales, fruta con cáscara, chía o legumbres.',
  });

  // 4. Carga glucémica (20 pts)
  const totalGL = items.reduce((sum, i) => sum + (i.gi * (i.carbs * (i.portion / 100)) / 100), 0);
  let glScore = 3;
  if (totalGL <= 10) glScore = 20;
  else if (totalGL <= 19) glScore = 14;
  else if (totalGL <= 30) glScore = 8;
  breakdown.push({
    label: 'Carga glucémica',
    score: glScore,
    max: 20,
    hint: `CG total ≈ ${Math.round(totalGL * 10) / 10}. ${totalGL <= 10 ? 'Baja: excelente.' : totalGL <= 19 ? 'Media: aceptable.' : 'Alta: reduce porciones o añade fibra/grasa.'}`,
  });

  // 5. Diversidad bioactiva (15 pts)
    const bioTags: BioTag[] = ['omega-3', 'polifenoles', 'antocianinas', 'sulforafano', 'licopeno', 'probióticos', 'beta-glucanos', 'vitamina-c', 'vitamina-e', 'magnesio', 'hierro', 'calcio', 'vitamina-d', 'vitamina-b12', 'folato', 'zinc', 'selenio', 'colina', 'yodo'];
  const foundTags = new Set<BioTag>();
  for (const i of items) for (const t of i.tags) if (bioTags.includes(t)) foundTags.add(t);
  const bioScore = Math.min(15, foundTags.size * 3);
  breakdown.push({
    label: 'Diversidad bioactiva',
    score: bioScore,
    max: 15,
    hint: foundTags.size > 0
      ? `${foundTags.size} bioactivo${foundTags.size > 1 ? 's' : ''}: ${Array.from(foundTags).join(', ')}.`
      : 'Añade variedad de colores: vegetales, frutas del bosque, pescado azul, semillas.',
  });

  const total = breakdown.reduce((s, b) => s + b.score, 0);
  const label = total >= 80 ? 'Excelente' : total >= 60 ? 'Bueno' : total >= 40 ? 'Mejorable' : 'Débil';
  return { total, label, breakdown };
}

// ─── PERFILES METABÓLICOS ───
export type ProfileId =
  | 'insulina' | 'diabetes2' | 'higado' | 'colesterol' | 'hipertension'
  | 'microbiota' | 'sii' | 'reflujo' | 'lactosa' | 'estrenimiento'
  | 'menopausia' | 'spm' | 'embarazo' | 'tiroides' | 'hormonal-m'
  | 'deporte' | 'perdida-grasa' | 'masa-muscular' | 'sarcopenia'
  | 'antiinflamatorio' | 'cognitiva' | 'cardiovascular' | 'osea'
  | 'vegano' | 'sueno' | 'ayuno';

export type ProfileCategory = 'glucosa' | 'digestivo' | 'hormonal' | 'cuerpo' | 'longevidad' | 'estilo';

export type Profile = {
  id: ProfileId;
  category: ProfileCategory;
  name: string;
  emoji: string;
  description: string;
  prioritize: BioTag[];
  tips: string[];
  caution?: string;
};

export const PROFILE_CATEGORIES: { id: ProfileCategory; label: string; emoji: string }[] = [
  { id: 'glucosa', label: 'Glucosa y metabolismo', emoji: '🩸' },
  { id: 'digestivo', label: 'Digestivo y microbiota', emoji: '🦠' },
  { id: 'hormonal', label: 'Hormonal y etapas', emoji: '⚖️' },
  { id: 'cuerpo', label: 'Cuerpo y rendimiento', emoji: '💪' },
  { id: 'longevidad', label: 'Longevidad y bienestar', emoji: '🌿' },
  { id: 'estilo', label: 'Estilo de vida', emoji: '🌙' },
];

export const PROFILES: Profile[] = [
  // ─── GLUCOSA Y METABOLISMO ───
  {
    id: 'insulina', category: 'glucosa',
    name: 'Resistencia a la insulina / SOP', emoji: '🩸',
    description: 'Prioriza alimentos que mejoran la sensibilidad a la insulina y aplanan los picos de glucosa.',
    prioritize: ['fibra', 'magnesio', 'proteina', 'grasa-saludable', 'polifenoles'],
    tips: [
      'Combina siempre carbohidratos con proteína, grasa saludable y fibra.',
      'El magnesio (espinaca, almendras, semillas) es cofactor de la señalización de la insulina.',
      'Los polifenoles (arándanos, té verde, aceite de oliva) reducen el estrés oxidativo.',
    ],
  },
  {
    id: 'diabetes2', category: 'glucosa',
    name: 'Prediabetes / diabetes tipo 2', emoji: '🩸',
    description: 'Prioriza alimentos que reducen la velocidad de absorción de glucosa y mejoran la sensibilidad a la insulina.',
    prioritize: ['fibra', 'proteina', 'grasa-saludable', 'magnesio', 'polifenoles'],
    tips: [
      'Elige carbohidratos de bajo IG: legumbres, cereales integrales, quinoa, avena.',
      'Evita azúcares libres y jugos; prioriza la fruta entera con cáscara.',
      'El magnesio y el cromo (granos enteros, vegetales) apoyan la señalización de la insulina.',
    ],
    caution: 'Educativo. Si tienes diabetes, coordina los cambios con tu médico o educador en diabetes y no suspendas tu medicación.',
  },
  {
    id: 'higado', category: 'glucosa',
    name: 'Hígado graso', emoji: '🫁',
    description: 'Reduce fructosa líquida y prioriza alimentos que favorecen la beta-oxidación hepática.',
    prioritize: ['fibra', 'proteina', 'omega-3', 'polifenoles'],
    tips: [
      'Evita jugos y refrescos: la fructosa líquida estimula la lipogénesis hepática.',
      'El omega-3 del pescado azul reduce la grasa hepática.',
      'El café sin azúcar y el té verde tienen efecto hepatoprotector.',
    ],
  },
  {
    id: 'colesterol', category: 'glucosa',
    name: 'Colesterol alto / dislipidemia', emoji: '🩸',
    description: 'Prioriza fibra soluble, grasa monoinsaturada y omega-3 para mejorar el perfil lipídico.',
    prioritize: ['fibra', 'grasa-saludable', 'omega-3', 'beta-glucanos', 'polifenoles'],
    tips: [
      'La fibra soluble (avena, legumbres, manzana) atrapa ácidos biliares y reduce el LDL.',
      'Sustituye grasas saturadas por aceite de oliva, aguacate, frutos secos y pescado azul.',
      'Los esteroles vegetales (frutos secos, semillas, legumbres) compiten con el colesterol por la absorción.',
    ],
  },
  {
    id: 'hipertension', category: 'glucosa',
    name: 'Hipertensión arterial', emoji: '🩸',
    description: 'Prioriza potasio, magnesio y polifenoles; reduce sodio y ultraprocesados.',
    prioritize: ['potasio', 'magnesio', 'polifenoles', 'fibra', 'grasa-saludable'],
    tips: [
      'Apunta a 4-5 g de potasio al día: aguacate, plátano, espinaca, legumbres, tomate.',
      'Reduce sodio: evita embutidos, conservas saladas y ultraprocesados.',
      'El patrón DASH y la dieta mediterránea han mostrado reducción de la presión arterial.',
    ],
    caution: 'Educativo. Si tienes hipertensión, no suspendas tu medicación; coordina con tu médico.',
  },

  // ─── DIGESTIVO Y MICROBIOTA ───
  {
    id: 'microbiota', category: 'digestivo',
    name: 'Salud intestinal / Microbiota', emoji: '🦠',
    description: 'Prioriza fibra fermentable y probióticos para diversificar tu microbiota.',
    prioritize: ['fibra', 'probióticos', 'beta-glucanos', 'polifenoles'],
    tips: [
      'Apunta a 30 vegetales distintos por semana para diversificar la microbiota.',
      'Los probióticos (yogur, kéfir) y prebióticos (ajo, cebolla, plátano verde) trabajan juntos.',
      'La fibra fermentable produce butirato, que mejora la salud del colon.',
    ],
  },
  {
    id: 'sii', category: 'digestivo',
    name: 'Colon irritable (SII)', emoji: '🦠',
    description: 'Prioriza fibra soluble, comidas regulares y alimentos bajos en FODMAP.',
    prioritize: ['fibra', 'probióticos', 'omega-3', 'polifenoles'],
    tips: [
      'La fibra soluble (avena, chía, zanahoria) suele tolerarse mejor que la insoluble.',
      'Prueba una dieta baja en FODMAP de forma temporal y reintroduce alimentos uno a uno.',
      'Come despacio, en porciones pequeñas y con horarios regulares.',
    ],
    caution: 'Educativo. El SII requiere diagnóstico médico; la dieta baja en FODMAP debe supervisarse.',
  },
  {
    id: 'reflujo', category: 'digestivo',
    name: 'Reflujo / gastritis', emoji: '🔥',
    description: 'Prioriza comidas ligeras y evita grasas saturadas, alcohol y comidas copiosas.',
    prioritize: ['fibra', 'proteina', 'grasa-saludable', 'probióticos'],
    tips: [
      'Come porciones pequeñas y espera 2-3 horas antes de acostarte.',
      'Evita alcohol, café en ayunas, picantes, fritos y ultraprocesados.',
      'Los probióticos (yogur, kéfir) y la fibra soluble pueden mejorar la mucosa gástrica.',
    ],
  },
  {
    id: 'lactosa', category: 'digestivo',
    name: 'Intolerancia a la lactosa', emoji: '🥛',
    description: 'Prioriza lácteos sin lactosa, fermentados y fuentes alternativas de calcio.',
    prioritize: ['calcio', 'proteina', 'probióticos', 'vitamina-d'],
    tips: [
      'Los yogures y quesos curados tienen poca lactosa y suelen tolerarse mejor.',
      'Elige leches sin lactosa o vegetales enriquecidas en calcio.',
      'Aporta calcio de otras fuentes: sardinas, tofu, kale, brócoli, sésamo.',
    ],
  },
  {
    id: 'estrenimiento', category: 'digestivo',
    name: 'Estreñimiento', emoji: '🚽',
    description: 'Prioriza fibra, hidratación y grasas saludables.',
    prioritize: ['fibra', 'beta-glucanos', 'magnesio', 'grasa-saludable', 'potasio'],
    tips: [
      'Apunta a 25-35 g de fibra al día: legumbres, avena, frutas con cáscara, verduras.',
      'Bebe 1.5-2 L de agua: la fibra sin líquido puede empeorar el estreñimiento.',
      'El magnesio (espinaca, almendras, semillas) relaja el intestino.',
    ],
  },

  // ─── HORMONAL Y ETAPAS DE LA VIDA ───
  {
    id: 'menopausia', category: 'hormonal',
    name: 'Menopausia / perimenopausia', emoji: '⚖️',
    description: 'Prioriza calcio, vitamina D, proteína y fitoestrógenos para hueso y metabolismo.',
    prioritize: ['calcio', 'vitamina-d', 'proteina', 'omega-3', 'polifenoles', 'fibra'],
    tips: [
      'El calcio (lácteos, sardinas, kale, tofu) + vitamina D protegen el hueso.',
      'La proteína (1-1.2 g/kg/día) previene la pérdida de masa muscular.',
      'Los fitoestrógenos (legumbres, soya, linaza) pueden aliviar síntomas vasomotores.',
    ],
  },
  {
    id: 'spm', category: 'hormonal',
    name: 'Síndrome premenstrual', emoji: '⚖️',
    description: 'Prioriza magnesio, calcio, vitamina D y carbohidratos complejos.',
    prioritize: ['magnesio', 'calcio', 'vitamina-d', 'omega-3', 'polifenoles'],
    tips: [
      'El magnesio (espinaca, almendras, semillas) reduce síntomas de SPM.',
      'El calcio y la vitamina D mejoran el ánimo y la retención de líquidos.',
      'Evita azúcar, alcohol y cafeína en exceso en la fase lútea.',
    ],
  },
  {
    id: 'embarazo', category: 'hormonal',
    name: 'Embarazo / lactancia', emoji: '🤰',
    description: 'Prioriza folato, hierro, calcio, omega-3 y proteína; evita alcohol y azúcares.',
    prioritize: ['folato', 'hierro', 'calcio', 'omega-3', 'proteina', 'vitamina-d', 'yodo'],
    tips: [
      'El folato (espinaca, lentejas, garbanzos) previene defectos del tubo neural.',
      'El hierro y el calcio son críticos; combínalos con vitamina C para absorber mejor.',
      'Evita alcohol, pescado crudo, carnes crudas y quesos no pasteurizados.',
    ],
    caution: 'Educativo. El embarazo y la lactancia requieren seguimiento médico y suplementación específica (ácido fólico, hierro, yodo, etc.).',
  },
  {
    id: 'tiroides', category: 'hormonal',
    name: 'Salud tiroidea', emoji: '🦋',
    description: 'Prioriza yodo, selenio y zinc; modera crucíferas crudas y soya sin fermentar.',
    prioritize: ['yodo', 'selenio', 'zinc', 'proteina', 'vitamina-d'],
    tips: [
      'El yodo (sal yodada, pescado, lácteos) y el selenio (nueces, huevo, pescado) son clave.',
      'Cocina las crucíferas (brócoli, coliflor, kale): al vapor conservan nutrientes y reducen goitrógenos.',
      'La soya fermentada (tempeh, miso) se tolera mejor que la soya cruda.',
    ],
    caution: 'Educativo. Si tienes hipotiroidismo o hipertiroidismo, coordina con tu endocrino.',
  },
  {
    id: 'hormonal-m', category: 'hormonal',
    name: 'Salud hormonal masculina', emoji: '🧔',
    description: 'Prioriza zinc, magnesio, vitamina D, omega-3 y antioxidantes.',
    prioritize: ['zinc', 'magnesio', 'vitamina-d', 'omega-3', 'polifenoles', 'proteina'],
    tips: [
      'El zinc (carne, huevo, garbanzos, almendras) es clave para la testosterona.',
      'La vitamina D y el magnesio apoyan la función hormonal.',
      'Los antioxidantes (tomate, arándanos, aceite de oliva) protegen la fertilidad.',
    ],
  },

  // ─── CUERPO Y RENDIMIENTO ───
  {
    id: 'deporte', category: 'cuerpo',
    name: 'Rendimiento deportivo', emoji: '🏃',
    description: 'Combina carbohidratos inteligentes con proteína y electrolitos según el momento del entrenamiento.',
    prioritize: ['proteina', 'potasio', 'magnesio', 'fibra', 'grasa-saludable'],
    tips: [
      'Antes de entrenar: carbohidrato + algo de proteína; después: proteína + carbohidrato.',
      'El potasio (plátano, aguacate) y el magnesio ayudan a la recuperación muscular.',
      'La hidratación con electrolitos es clave en sesiones largas.',
    ],
  },
  {
    id: 'perdida-grasa', category: 'cuerpo',
    name: 'Pérdida de grasa', emoji: '🔥',
    description: 'Prioriza proteína, fibra y grasas saludables; controla la densidad calórica.',
    prioritize: ['proteina', 'fibra', 'grasa-saludable', 'polifenoles'],
    tips: [
      'Apunta a 1.6-2.2 g/kg de proteína al día para preservar músculo.',
      'La fibra y la proteína aumentan la saciedad: verduras, legumbres, frutas con cáscara.',
      'El déficit moderado (300-500 kcal) es más sostenible que el agresivo.',
    ],
  },
  {
    id: 'masa-muscular', category: 'cuerpo',
    name: 'Ganancia de masa muscular', emoji: '💪',
    description: 'Prioriza proteína, carbohidratos inteligentes y grasas saludables.',
    prioritize: ['proteina', 'potasio', 'magnesio', 'grasa-saludable', 'vitamina-d'],
    tips: [
      'Distribuye 20-40 g de proteína en cada comida (4-5 tomas).',
      'Combina carbohidratos con proteína después de entrenar.',
      'El magnesio y el potasio (plátano, aguacate, legumbres) apoyan la recuperación.',
    ],
  },
  {
    id: 'sarcopenia', category: 'cuerpo',
    name: 'Adulto mayor / sarcopenia', emoji: '👴',
    description: 'Prioriza proteína de calidad, vitamina D y calcio.',
    prioritize: ['proteina', 'vitamina-d', 'calcio', 'omega-3', 'magnesio'],
    tips: [
      'Apunta a 1-1.2 g/kg de proteína al día, repartida en 3-4 comidas.',
      'La vitamina D (pescado, huevo, sol) y el calcio protegen hueso y músculo.',
      'El entrenamiento de fuerza es el mejor estímulo para preservar masa muscular.',
    ],
  },

  // ─── LONGEVIDAD Y BIENESTAR ───
  {
    id: 'antiinflamatorio', category: 'longevidad',
    name: 'Antiinflamatorio / Longevidad', emoji: '🌿',
    description: 'Prioriza omega-3, polifenoles y antioxidantes para reducir la inflamación crónica.',
    prioritize: ['omega-3', 'polifenoles', 'antocianinas', 'vitamina-c', 'vitamina-e', 'sulforafano'],
    tips: [
      'El omega-3 (salmón, sardina, nueces, chía) reduce marcadores inflamatorios.',
      'Los polifenoles del aceite de oliva virgen extra y las frutas del bosque son potentes antiinflamatorios.',
      'El sulforafano del brócoli activa la vía Nrf2 y reduce el estrés oxidativo.',
    ],
  },
  {
    id: 'cognitiva', category: 'longevidad',
    name: 'Salud cognitiva / cerebral', emoji: '🧠',
    description: 'Prioriza omega-3, polifenoles, colina y antioxidantes.',
    prioritize: ['omega-3', 'polifenoles', 'antocianinas', 'colina', 'vitamina-e'],
    tips: [
      'El omega-3 DHA (salmón, sardina, nueces, chía) es clave para el cerebro.',
      'Los polifenoles (arándanos, té verde, aceite de oliva) reducen el estrés oxidativo neuronal.',
      'La colina (huevo, soya, garbanzos) es precursora de acetilcolina.',
    ],
  },
  {
    id: 'cardiovascular', category: 'longevidad',
    name: 'Salud cardiovascular', emoji: '❤️',
    description: 'Prioriza omega-3, fibra soluble, potasio y polifenoles; reduce sodio y grasas trans.',
    prioritize: ['omega-3', 'fibra', 'potasio', 'polifenoles', 'grasa-saludable', 'beta-glucanos'],
    tips: [
      'El omega-3 y la fibra soluble reducen triglicéridos y LDL.',
      'El potasio (aguacate, plátano, espinaca) y el magnesio ayudan a controlar la presión.',
      'Evita grasas trans y ultraprocesados; prioriza aceite de oliva y pescado azul.',
    ],
  },
  {
    id: 'osea', category: 'longevidad',
    name: 'Salud ósea / osteoporosis', emoji: '🦴',
    description: 'Prioriza calcio, vitamina D, magnesio y proteína.',
    prioritize: ['calcio', 'vitamina-d', 'magnesio', 'proteina', 'vitamina-c'],
    tips: [
      'El calcio (lácteos, sardinas, kale, tofu, sésamo) + vitamina D protegen el hueso.',
      'La vitamina K (verduras de hoja verde) y el magnesio apoyan la mineralización.',
      'La proteína y el entrenamiento de fuerza preservan masa ósea.',
    ],
  },

  // ─── ESTILO DE VIDA ───
  {
    id: 'vegano', category: 'estilo',
    name: 'Vegano / vegetariano', emoji: '🌱',
    description: 'Prioriza proteína vegetal completa, hierro, B12, calcio y omega-3.',
    prioritize: ['proteina', 'hierro', 'calcio', 'vitamina-b12', 'omega-3', 'zinc', 'folato'],
    tips: [
      'Combina leguminosas + cereales para proteína completa; la soya y quinoa son completas.',
      'El hierro vegetal se absorbe mejor con vitamina C; evita té en la misma comida.',
      'Suplementa B12 y considera omega-3 de algas y vitamina D.',
    ],
    caution: 'Educativo. La dieta vegana requiere planificación y suplementación (B12, omega-3, vitamina D, yodo).',
  },
  {
    id: 'sueno', category: 'estilo',
    name: 'Estrés y sueño', emoji: '🌙',
    description: 'Prioriza magnesio, triptófano, carbohidratos complejos y evita cafeína tarde.',
    prioritize: ['magnesio', 'proteina', 'fibra', 'potasio', 'polifenoles'],
    tips: [
      'El magnesio (espinaca, almendras, semillas) y el triptófano (huevo, lácteos, avena) favorecen el sueño.',
      'Evita cafeína después de las 14:00 y alcohol antes de dormir.',
      'Cenas ligeras con proteína + verdura + carbohidrato complejo.',
    ],
  },
  {
    id: 'ayuno', category: 'estilo',
    name: 'Ayuno intermitente / low carb', emoji: '⏳',
    description: 'Prioriza proteína, grasas saludables y electrolitos; adapta la ventana de comida.',
    prioritize: ['proteina', 'grasa-saludable', 'fibra', 'potasio', 'magnesio'],
    tips: [
      'Rompe el ayuno con proteína + grasa saludable, no con azúcares.',
      'Asegura electrolitos (sodio, potasio, magnesio) si haces ayunos largos.',
      'El café y el té sin azúcar no rompen el ayuno.',
    ],
    caution: 'Educativo. No recomendado en embarazo, lactancia, diabetes tipo 1 o trastornos alimentarios.',
  },
];
export const PROFILES: Profile[] = [
  {
    id: 'insulina',
    name: 'Resistencia a la insulina / SOP',
    emoji: '🩸',
    description: 'Prioriza alimentos que mejoran la sensibilidad a la insulina y aplanan los picos de glucosa.',
    prioritize: ['fibra', 'magnesio', 'proteina', 'grasa-saludable', 'polifenoles'],
    tips: [
      'Combina siempre carbohidratos con proteína, grasa saludable y fibra.',
      'El magnesio (espinaca, almendras, semillas) es cofactor de la señalización de la insulina.',
      'Los polifenoles (arándanos, té verde, aceite de oliva) reducen el estrés oxidativo.',
    ],
  },
  {
    id: 'higado',
    name: 'Hígado graso',
    emoji: '🫁',
    description: 'Reduce fructosa líquida y prioriza alimentos que favorecen la beta-oxidación hepática.',
    prioritize: ['fibra', 'proteina', 'omega-3', 'polifenoles'],
    tips: [
      'Evita jugos y refrescos: la fructosa líquida estimula la lipogénesis hepática.',
      'El omega-3 del pescado azul reduce la grasa hepática.',
      'El café sin azúcar y el té verde tienen efecto hepatoprotector.',
    ],
  },
  {
    id: 'microbiota',
    name: 'Salud intestinal / Microbiota',
    emoji: '🦠',
    description: 'Prioriza fibra fermentable y probióticos para diversificar tu microbiota.',
    prioritize: ['fibra', 'probióticos', 'beta-glucanos', 'polifenoles'],
    tips: [
      'Apunta a 30 vegetales distintos por semana para diversificar la microbiota.',
      'Los probióticos (yogur, kéfir) y prebióticos (ajo, cebolla, plátano verde) trabajan juntos.',
      'La fibra fermentable produce butirato, que mejora la salud del colon.',
    ],
  },
  {
    id: 'deporte',
    name: 'Rendimiento deportivo',
    emoji: '🏃',
    description: 'Combina carbohidratos inteligentes con proteína y electrolitos según el momento del entrenamiento.',
    prioritize: ['proteina', 'potasio', 'magnesio', 'fibra', 'grasa-saludable'],
    tips: [
      'Antes de entrenar: carbohidrato + algo de proteína; después: proteína + carbohidrato.',
      'El potasio (plátano, aguacate) y el magnesio ayudan a la recuperación muscular.',
      'La hidratación con electrolitos es clave en sesiones largas.',
    ],
  },
  {
    id: 'antiinflamatorio',
    name: 'Antiinflamatorio / Longevidad',
    emoji: '🌿',
    description: 'Prioriza omega-3, polifenoles y antioxidantes para reducir la inflamación crónica.',
    prioritize: ['omega-3', 'polifenoles', 'antocianinas', 'vitamina-c', 'vitamina-e', 'sulforafano'],
    tips: [
      'El omega-3 (salmón, sardina, nueces, chía) reduce marcadores inflamatorios.',
      'Los polifenoles del aceite de oliva virgen extra y las frutas del bosque son potentes antiinflamatorios.',
      'El sulforafano del brócoli activa la vía Nrf2 y reduce el estrés oxidativo.',
    ],
  },
];

// ─── TAGS ───
export const ALL_TAGS: BioTag[] = [
  'proteina', 'fibra', 'grasa-saludable', 'omega-3', 'vitamina-c',
  'hierro', 'magnesio', 'polifenoles', 'probióticos', 'sulforafano',
  'beta-glucanos', 'antocianinas', 'licopeno', 'calcio', 'vitamina-e',
  'potasio', 'vitamina-d', 'vitamina-b12', 'folato', 'zinc', 'selenio', 'colina', 'yodo',
];

export const TAG_LABELS: Record<BioTag, string> = {
  'proteina': 'Proteína',
  'fibra': 'Fibra',
  'grasa-saludable': 'Grasa saludable',
  'omega-3': 'Omega-3',
  'vitamina-c': 'Vitamina C',
  'hierro': 'Hierro',
  'magnesio': 'Magnesio',
  'polifenoles': 'Polifenoles',
  'probióticos': 'Probióticos',
  'sulforafano': 'Sulforafano',
  'beta-glucanos': 'Beta-glucanos',
  'antocianinas': 'Antocianinas',
  'licopeno': 'Licopeno',
  'calcio': 'Calcio',
  'vitamina-e': 'Vitamina E',
  'potasio': 'Potasio',
  'azucar-libre': 'Azúcar libre',
  'vitamina-d': 'Vitamina D',
  'vitamina-b12': 'Vitamina B12',
  'folato': 'Folato',
  'zinc': 'Zinc',
  'selenio': 'Selenio',
  'colina': 'Colina',
  'yodo': 'Yodo',
};

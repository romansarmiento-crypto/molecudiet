export type LessonCategory = 'Fundamentos' | 'Hacks' | 'Mitos' | 'Sinergias' | 'Comparaciones';

export type Lesson = {
  id: string;
  category: LessonCategory;
  emoji: string;
  question: string;
  answer: string;
  takeaway: string;
};

export const LESSON_CATEGORIES: LessonCategory[] = ['Fundamentos', 'Hacks', 'Mitos', 'Sinergias', 'Comparaciones'];

export const LESSONS: Lesson[] = [
  {
    id: 'ig-vs-cg',
    category: 'Fundamentos',
    emoji: '📊',
    question: '¿Índice glucémico (IG) y carga glucémica (CG) son lo mismo?',
    answer: 'No. El IG mide la velocidad con que un alimento sube la glucosa (0-100). La CG = IG × carbohidratos de la porción / 100 y mide el impacto real según cuánto comes. La sandía tiene IG alto (~72) pero CG baja por su alto contenido de agua; el pan blanco tiene IG alto y CG alta.',
    takeaway: 'Mira la CG, no solo el IG: la porción importa.',
  },
  {
    id: 'enfriar-arroz',
    category: 'Hacks',
    emoji: '🧊',
    question: '¿Por qué enfriar el arroz o la papa baja el pico glucémico?',
    answer: 'Al cocer y enfriar 12 h, el almidón se reorganiza en una forma cristalina (almidón retrógrado o resistente) que las enzimas digestivas no pueden romper fácilmente. Llega intacto al colon, donde fermenta y produce butirato. El pico glucémico puede bajar hasta un 25%.',
    takeaway: 'Cocina → enfría 12 h → recalienta suave (no a máxima potencia).',
  },
  {
    id: 'platano-verde-maduro',
    category: 'Comparaciones',
    emoji: '🍌',
    question: '¿Por qué el plátano verde no sube igual que el maduro?',
    answer: 'El plátano verde está lleno de almidón resistente que se comporta como fibra y produce un pico glucémico moderado. Al madurar, ese almidón se convierte en azúcares libres (fructosa, glucosa, sacarosa) que se absorben rápido y disparan la glucosa.',
    takeaway: 'Cuanto más verde, más almidón resistente y menor pico.',
  },
  {
    id: 'orden-comida',
    category: 'Hacks',
    emoji: '🥗',
    question: '¿Importa el orden en que como los alimentos del plato?',
    answer: 'Sí. Empezar por verdura/fibra, seguir con proteína/grasa y terminar con carbohidratos reduce el pico glucémico hasta un 30-40%. La fibra y la proteína ralentizan el vaciamiento gástrico antes de que lleguen los carbohidratos.',
    takeaway: 'Fibra → proteína/grasa → carbohidrato.',
  },
  {
    id: 'vinagre-limon',
    category: 'Hacks',
    emoji: '🍋',
    question: '¿Por qué añadir vinagre o limón a los carbohidratos reduce el pico?',
    answer: 'El ácido acético (vinagre) y el ácido cítrico (limón) inhiben parcialmente la alfa-amilasa y la glucosidasa intestinales, y retrasan el vaciamiento gástrico. Un chorrito de vinagre en la ensalada o limón sobre el arroz puede bajar el pico 20-30%.',
    takeaway: 'Un chorrito de ácido antes de los carbohidratos aplana la curva.',
  },
  {
    id: 'proteina-glp1',
    category: 'Fundamentos',
    emoji: '🧬',
    question: '¿Por qué la proteína aplana la curva de glucosa?',
    answer: 'La proteína estimula la liberación de GLP-1 y PYY (hormonas intestinales de saciedad) y de CCK, y frena el vaciamiento gástrico. Los carbohidratos llegan más lentamente al intestino y el pico glucémico se reduce. Además la proteína activa la insulina de forma gradual.',
    takeaway: 'Proteína primero: el cuerpo libera sus propias hormonas anti-pico.',
  },
  {
    id: 'vit-c-hierro',
    category: 'Sinergias',
    emoji: '🥬',
    question: '¿Por qué añadir limón o pimiento a la espinaca o lentejas?',
    answer: 'El hierro vegetal (no hemo) se absorbe mal porque está en forma férrica (Fe³⁺) y forma complejos con fitatos y taninos. La vitamina C lo reduce a Fe²⁺ (forma ferrosa), que se absorbe hasta 3 veces mejor. Los taninos del té negro, en cambio, inhiben su absorción.',
    takeaway: 'Hierro vegetal + vitamina C = sinergia; evita el té en la misma comida.',
  },
  {
    id: 'grasa-licopeno',
    category: 'Sinergias',
    emoji: '🍅',
    question: '¿Por qué el tomate con aceite de oliva es mejor que el tomate solo?',
    answer: 'El licopeno (y los carotenoides en general) es liposoluble: necesita grasa para absorberse. Cocinar el tomate con aceite de oliva aumenta su biodisponibilidad 2-3 veces y potencia su efecto antioxidante. Lo mismo pasa con la zanahoria y la ahuyama.',
    takeaway: 'Vegetales naranjas/rojos + grasa = absorción óptima.',
  },
  {
    id: 'pan-blanco',
    category: 'Fundamentos',
    emoji: '🍞',
    question: '¿Por qué el pan blanco dispara tanto la glucosa?',
    answer: 'El pan blanco está hecho de harina refinada: sin salvado ni germen, el almidón queda expuesto a la amilasa y se hidroliza muy rápido. Su IG (~75) genera un pico brusco de glucosa e insulina. Acompañarlo con proteína, grasa y fibra (huevo, aguacate, verduras) reduce el pico drásticamente.',
    takeaway: 'Pan blanco solo = pico rojo; con proteína y grasa = pico amarillo.',
  },
  {
    id: 'leguminosas-inteligentes',
    category: 'Mitos',
    emoji: '🫘',
    question: '¿Las leguminosas son "carbohidratos malos"?',
    answer: 'Mito. Las leguminosas tienen IG bajo (25-35), mucha fibra fermentable y proteína vegetal. La combinación hace que se absorban lentamente y alimenten a la microbiota intestinal. Son uno de los carbohidratos más "inteligentes" que existen.',
    takeaway: 'Leguminosas = carbohidrato inteligente con fibra y proteína.',
  },
  {
    id: 'fruta-noche',
    category: 'Mitos',
    emoji: '🌙',
    question: '¿Es malo comer fruta por la noche?',
    answer: 'Mito. La fruta entera con fibra se tolera bien a cualquier hora si no hay una condición metabólica específica. Lo que importa es la porción y el contexto: una manzana con almendras antes de dormir no sube más la glucosa que un postre procesado. Las frutas altas en IG (sandía, plátano maduro) sí es mejor acompañarlas con proteína o grasa.',
    takeaway: 'Fruta entera: siempre mejor que postres procesados, a cualquier hora.',
  },
  {
    id: 'almidon-resistente',
    category: 'Fundamentos',
    emoji: '🌾',
    question: '¿Qué es el almidón resistente y por qué importa?',
    answer: 'Es un tipo de almidón que resiste la digestión en el intestino delgado y llega intacto al colon, donde las bacterias lo fermentan produciendo butirato (un ácido graso de cadena corta). El butirato mejora la sensibilidad a la insulina, reduce la inflamación y fortalece la barrera intestinal. Se forma al enfriar arroz, papa, yuca o al consumir plátano verde.',
    takeaway: 'Almidón resistente = comida para tu microbiota con efecto metabólico.',
  },
];

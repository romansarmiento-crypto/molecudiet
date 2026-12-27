'use client';
import { useState, useMemo, useRef } from 'react';

type Semaforo = 'verde' | 'amarillo' | 'rojo';

type Food = {
  id: string;
  name: string;
  emoji: string;
  category: string;
  semaforo: Semaforo;
  companion: string;
  companionExamples: string[];
  explanation: string;
  molecularTip: string;
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const FOODS: Food[] = [
  // ─── VERDURAS ───
  { id:'brocoli', name:'Brócoli', emoji:'🥦', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aceite de oliva','Huevo'], explanation:'Fibra, sulforafano y vitamina C. Acompañante ideal de cualquier proteína.', molecularTip:'El sulforafano activa Nrf2 y reduce el estrés oxidativo.' },
  { id:'espinaca', name:'Espinaca', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Pollo'], explanation:'Fibra, hierro, magnesio y folato. Ideal con proteínas.', molecularTip:'Magnesio y nitratos mejoran la función endotelial.' },
  { id:'remolacha', name:'Remolacha / Betarraga', emoji:'🫜', category:'Verdura', semaforo:'amarillo', companion:'Proteína + grasa saludable + hoja verde', companionExamples:['Huevo','Aceite de oliva','Nueces','Espinaca'], explanation:'IG moderado por azúcares naturales. Con proteína, grasa y fibra se suaviza.', molecularTip:'Nitratos mejoran la función endotelial; la fibra y grasa moderan la absorción.' },
  { id:'zanahoria', name:'Zanahoria', emoji:'🥕', category:'Verdura', semaforo:'amarillo', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Hummus','Aguacate','Yogur griego'], explanation:'Cocida tiene IG moderado. Cruda y con grasa, su impacto es menor.', molecularTip:'Carotenoides liposolubles: la grasa mejora su absorción.' },
  { id:'ahuyama', name:'Ahuyama / Calabaza / Zapallo', emoji:'🎃', category:'Verdura / Carbohidrato suave', semaforo:'amarillo', companion:'Proteína + grasa saludable', companionExamples:['Huevo','Queso','Aceite de oliva','Almendras'], explanation:'Carbohidratos suaves y fibra. Combínala con proteína y grasa.', molecularTip:'Carotenoides liposolubles: la grasa mejora su absorción.' },
  { id:'tomate', name:'Tomate', emoji:'🍅', category:'Verdura', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Aguacate','Huevo','Queso'], explanation:'Bajo IG. Rico en licopeno y fibra.', molecularTip:'El licopeno es liposoluble: se absorbe mejor con aceite de oliva.' },
  { id:'lechuga', name:'Lechuga', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Atún','Aguacate','Aceite de oliva'], explanation:'Muy bajo IG. Aporta fibra y agua.', molecularTip:'La fibra y el agua aumentan la saciedad y ralentizan la absorción.' },
  { id:'pepino', name:'Pepino', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Hummus','Aguacate','Huevo'], explanation:'Muy bajo IG, alto contenido de agua.', molecularTip:'Su fibra soluble ralentiza el vaciamiento gástrico.' },
  { id:'cebolla', name:'Cebolla', emoji:'🧅', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Aguacate'], explanation:'Bajo IG. Aporta quercetina y compuestos sulfurados.', molecularTip:'La quercetina tiene efecto antiinflamatorio y mejora la sensibilidad a la insulina.' },
  { id:'pimiento', name:'Pimiento / Chile dulce / Pimentón', emoji:'🫑', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aguacate','Aceite de oliva'], explanation:'Bajo IG. Muy rico en vitamina C.', molecularTip:'La vitamina C y los carotenoides mejoran el estrés oxidativo.' },
  { id:'col', name:'Col / Repollo', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Huevo','Aceite de oliva','Aguacate'], explanation:'Bajo IG. Fibra y glucosinolatos.', molecularTip:'Los glucosinolatos se convierten en sulforafano con efecto antiinflamatorio.' },
  { id:'coliflor', name:'Coliflor', emoji:'🥦', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aceite de oliva','Huevo'], explanation:'Bajo IG. Alternativa baja en almidón a la papa.', molecularTip:'Su fibra y compuestos azufrados activan vías de detoxificación.' },
  { id:'berenjena', name:'Berenjena', emoji:'🍆', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Huevo','Aceite de oliva','Queso'], explanation:'Bajo IG. Rica en fibra y antioxidantes.', molecularTip:'Su fibra y polifenoles mejoran la sensibilidad a la insulina.' },
  { id:'champinones', name:'Champiñones', emoji:'🍄', category:'Verdura / Hongos', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Muy bajo IG. Aportan umami y vitamina D.', molecularTip:'Su fibra y polisacáridos modulan la microbiota intestinal.' },
  { id:'acelga', name:'Acelga', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Pollo'], explanation:'Bajo IG. Fibra, magnesio y hierro.', molecularTip:'El magnesio y la fibra mejoran la señalización de la insulina.' },
  { id:'kale', name:'Kale / Col rizada', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Aceite de oliva'], explanation:'Bajo IG. Muy denso en nutrientes y fibra.', molecularTip:'El sulforafano y la fibra mejoran la respuesta metabólica.' },
  { id:'rucula', name:'Rúcula', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aguacate','Queso'], explanation:'Bajo IG. Aporta nitratos y fibra.', molecularTip:'Los nitratos vegetales mejoran la función endotelial.' },
  { id:'apio', name:'Apio', emoji:'🥬', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Hummus','Mantequilla de maní','Queso','Huevo'], explanation:'Muy bajo IG. Fibra y agua.', molecularTip:'Su fibra insoluble y soluble ralentiza la absorción.' },
  { id:'ejotes', name:'Ejotes / Vainitas / Chauchas', emoji:'🫛', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Almendras'], explanation:'Bajo IG. Fibra vegetal que ralentiza la absorción.', molecularTip:'Su fibra soluble forma un gel que enlentece el vaciamiento gástrico.' },
  { id:'alcachofa', name:'Alcachofa', emoji:'🌿', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Limón'], explanation:'Bajo IG. Muy alta en fibra y cinarina.', molecularTip:'La cinarina y la fibra favorecen la digestión y la sensibilidad a la insulina.' },
  { id:'esparragos', name:'Espárragos', emoji:'🌿', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Queso'], explanation:'Muy bajo IG. Fibra y folato.', molecularTip:'Su fibra y compuestos azufrados favorecen el metabolismo.' },
  { id:'puerro', name:'Puerro', emoji:'🧅', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Bajo IG. Fibra y compuestos sulfurados.', molecularTip:'Los compuestos sulfurados y la fibra mejoran la digestión.' },
  { id:'repollitos-bruselas', name:'Repollitos de Bruselas', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Pollo'], explanation:'Bajo IG. Fibra y sulforafano.', molecularTip:'El sulforafano activa la vía Nrf2 y reduce el estrés oxidativo.' },
  { id:'calabacin', name:'Calabacín / Zucchini / Zuquini', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Muy bajo IG. Alto contenido de agua y fibra.', molecularTip:'Su fibra soluble ralentiza el vaciamiento gástrico.' },
  { id:'rabano', name:'Rábano', emoji:'🌶️', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Aguacate','Huevo','Aceite de oliva','Queso'], explanation:'Muy bajo IG. Fibra y compuestos azufrados.', molecularTip:'Los compuestos azufrados y la fibra favorecen la digestión.' },
  { id:'jicama', name:'Jícama', emoji:'🥔', category:'Verdura / Tubérculo', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Limón','Aguacate','Huevo','Chile'], explanation:'Bajo IG. Rica en fibra y agua.', molecularTip:'Su fibra soluble (inulina) modula la microbiota intestinal.' },
  { id:'maiz-tierno', name:'Maíz tierno / Choclo', emoji:'🌽', category:'Verdura / Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Queso','Aguacate','Frijoles'], explanation:'IG moderado. Combínalo con proteína y grasa.', molecularTip:'La grasa y la proteína moderan la velocidad de absorción de sus azúcares.' },
  { id:'palmito', name:'Palmito', emoji:'🌴', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Ensalada','Aguacate','Atún','Huevo'], explanation:'Bajo IG. Fibra y textura crujiente.', molecularTip:'Su fibra insoluble favorece el tránsito intestinal.' },
  { id:'nabo', name:'Nabo', emoji:'🥕', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Huevo','Aceite de oliva','Queso'], explanation:'Bajo IG. Fibra y compuestos azufrados.', molecularTip:'La fibra y los compuestos azufrados favorecen el metabolismo.' },
  { id:'chayote', name:'Chayote / Guatila / Papa del aire', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Bajo IG. Alto contenido de agua y fibra.', molecularTip:'Su fibra soluble ralentiza la absorción de glucosa.' },

  // ─── TUBÉRCULOS ───
  { id:'papa', name:'Papa / Patata', emoji:'🥔', category:'Carbohidrato / Tubérculo', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aceite de oliva','Ensalada','Yogur griego'], explanation:'IG alto si está caliente. Enfriada desarrolla almidón resistente.', molecularTip:'El almidón resistente se fermenta en el colon produciendo butirato.' },
  { id:'yuca', name:'Yuca / Mandioca', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Carne magra','Aguacate','Ensalada'], explanation:'IG moderado-alto caliente. Acompáñala con proteína y grasa; fría desarrolla almidón resistente.', molecularTip:'El almidón resistente que se forma al enfriar se fermenta en el colon.' },
  { id:'batata', name:'Batata / Camote', emoji:'🍠', category:'Carbohidrato / Tubérculo', semaforo:'amarillo', companion:'Proteína + grasa saludable', companionExamples:['Huevo','Pollo','Aguacate','Aceite de oliva'], explanation:'IG moderado. Buena fuente de beta-caroteno y fibra.', molecularTip:'Sus carotenoides son liposolubles: la grasa mejora su absorción.' },
  { id:'name', name:'Ñame', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Carne magra','Aguacate','Ensalada'], explanation:'IG moderado. Similar a la yuca; acompáñalo con proteína y grasa.', molecularTip:'El almidón resistente se fermenta en el colon produciendo butirato.' },
  { id:'arracacha', name:'Arracacha', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Carne','Aguacate','Ensalada'], explanation:'IG moderado. Tubérculo andino rico en almidón y carotenoides.', molecularTip:'Sus carotenoides son liposolubles: la grasa mejora su absorción.' },
  { id:'malanga', name:'Malanga', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Carne','Aguacate','Ensalada'], explanation:'IG moderado. Tubérculo tropical rico en almidón resistente.', molecularTip:'Su almidón resistente se fermenta en el colon y modera la respuesta glucémica.' },

  // ─── FRUTAS ───
  { id:'manzana', name:'Manzana', emoji:'🍎', category:'Fruta', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Almendras','Mantequilla de maní','Yogur griego','Nueces'], explanation:'Con cáscara aporta pectina que modera la glucosa.', molecularTip:'La pectina forma un gel que enlentece la absorción.' },
  { id:'platano-maduro', name:'Plátano maduro', emoji:'🍌', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Mantequilla de maní','Almendras','Yogur griego','Nueces'], explanation:'Más azúcares libres que el verde. Combínalo con proteína o grasa.', molecularTip:'La grasa y la proteína ralentizan el vaciamiento gástrico.' },
  { id:'platano-verde', name:'Plátano verde', emoji:'🍌', category:'Carbohidrato / almidón resistente', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Aguacate','Frijoles','Carne magra'], explanation:'Rico en almidón resistente. Menor pico glucémico que el maduro.', molecularTip:'El almidón resistente se fermenta en el colon y produce butirato.' },
  { id:'banano', name:'Banano / Plátano dulce', emoji:'🍌', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Mantequilla de maní','Almendras','Yogur griego','Nueces'], explanation:'Fruta con IG moderado. Combínalo con proteína o grasa.', molecularTip:'La grasa y la proteína ralentizan el vaciamiento gástrico.' },
  { id:'pera', name:'Pera', emoji:'🍐', category:'Fruta', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Almendras','Nueces','Yogur griego','Queso'], explanation:'Con cáscara aporta pectina y fibra.', molecularTip:'La pectina forma un gel que enlentece la absorción de glucosa.' },
  { id:'naranja', name:'Naranja entera', emoji:'🍊', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Almendras','Yogur griego','Nueces','Huevo'], explanation:'La fruta entera con fibra tiene menor impacto que el jugo.', molecularTip:'La fibra de la pulpa ralentiza la absorción de fructosa.' },
  { id:'mandarina', name:'Mandarina', emoji:'🍊', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Almendras','Yogur griego','Nueces','Huevo'], explanation:'Fruta entera con fibra; mejor que el jugo.', molecularTip:'La fibra de la pulpa ralentiza la absorción de fructosa.' },
  { id:'fresa', name:'Fresa / Frutilla', emoji:'🍓', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG. Antioxidantes y fibra.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'arandanos', name:'Arándanos', emoji:'🫐', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG. Muy ricos en antocianinas.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'frambuesas', name:'Frambuesas', emoji:'🍇', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG. Muy alta en fibra.', molecularTip:'Su alta fibra ralentiza la absorción de azúcares.' },
  { id:'mora', name:'Mora', emoji:'🫐', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG. Antioxidantes y fibra.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'uvas', name:'Uvas', emoji:'🍇', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Queso','Nueces','Almendras','Yogur griego'], explanation:'IG moderado. Con proteína y grasa su pico se modera.', molecularTip:'La grasa y la proteína ralentizan el vaciamiento gástrico.' },
  { id:'sandia', name:'Sandía', emoji:'🍉', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Queso','Yogur griego','Almendras','Nueces'], explanation:'IG alto pero baja carga glucémica por su contenido de agua.', molecularTip:'Su alto contenido de agua diluye los azúcares y reduce la carga glucémica.' },
  { id:'melon', name:'Melón', emoji:'🍈', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Jamón','Yogur griego','Almendras','Queso'], explanation:'IG moderado-alto. Acompáñalo con proteína.', molecularTip:'La proteína y la grasa ralentizan la absorción de azúcares.' },
  { id:'pina', name:'Piña / Ananá', emoji:'🍍', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Queso','Nueces'], explanation:'IG moderado. Con proteína y grasa se modera el pico.', molecularTip:'La bromelina mejora la digestión de proteínas.' },
  { id:'mango', name:'Mango', emoji:'🥭', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Nueces'], explanation:'IG moderado. Muy maduro sube más; combínalo con proteína.', molecularTip:'La grasa y la proteína ralentizan la absorción de fructosa.' },
  { id:'papaya', name:'Papaya', emoji:'🫐', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Al
const SEMAFORO_DATA = [
  { key:'verde', title:'Verde', subtitle:'Estables', description:'Combinaciones que aplanan la curva de glucosa.', items:['Proteína + grasa + fibra','Huevo + aguacate + espinaca','Salmón + brócoli + quinoa','Yogur griego + almendras + arándanos','Leguminosas + aceite de oliva'] },
  { key:'amarillo', title:'Amarillo', subtitle:'Con moderación', description:'Carbohidratos que necesitan un acompañante para no disparar la insulina.', items:['Arroz + pollo + verduras','Pasta al dente + aceite de oliva','Papa + huevo + ensalada','Plátano + mantequilla de maní','Pan integral + aguacate'] },
  { key:'rojo', title:'Rojo', subtitle:'Picos de insulina', description:'Combinaciones que disparan la glucosa. Evítalas o acompáñalas con proteína y fibra.', items:['Pan blanco solo','Jugo de fruta en ayunas','Cereal azucarado con leche','Refresco + comida rápida','Dulces sin proteína ni fibra'] },
];

const BREAKFASTS = [
  { name:'Huevos revueltos con aguacate y pan integral', desc:'Proteína + grasa saludable + carbohidrato integral', emoji:'🍳' },
  { name:'Yogur griego con nueces, chía y arándanos', desc:'Proteína láctea + omega-3 + fibra soluble', emoji:'🥛' },
  { name:'Avena con leche, almendras y fresas', desc:'Beta-glucanos + grasa + antioxidantes', emoji:'🥣' },
  { name:'Tostada integral con salmón ahumado y aguacate', desc:'Proteína + omega-3 + grasa monoinsaturada', emoji:'🥑' },
  { name:'Omelette de espinaca con queso y tomate', desc:'Proteína + hierro + licopeno', emoji:'🥚' },
];

const LUNCHES = [
  { name:'Salmón a la plancha con quinoa y brócoli', desc:'Omega-3 + proteína completa + fibra crucífera', emoji:'🐟' },
  { name:'Pollo con ensalada de aguacate y garbanzos', desc:'Proteína magra + grasa monoinsaturada + fibra', emoji:'🍗' },
  { name:'Tacos de frijoles con guacamole y pico de gallo', desc:'Proteína vegetal + grasa + fibra', emoji:'🌮' },
  { name:'Bowl de arroz integral con tofu y verduras', desc:'Proteína vegetal + carbohidrato integral + fibra', emoji:'🍱' },
  { name:'Lentejas guisadas con arroz integral y ensalada', desc:'Proteína completa + fibra + antioxidantes', emoji:'🫘' },
];

const DINNERS = [
  { name:'Pescado blanco con espinacas salteadas y batata', desc:'Proteína ligera + hierro + carbohidrato complejo', emoji:'🐠' },
  { name:'Tofu salteado con verduras y arroz integral', desc:'Proteína vegetal + fibra + carbohidrato integral', emoji:'🍲' },
  { name:'Omelette de champiñones con ensalada verde', desc:'Proteína + umami + fibra', emoji:'🍳' },
  { name:'Pechuga de pavo con puré de coliflor y brócoli', desc:'Proteína magra + fibra + sulforafano', emoji:'🦃' },
  { name:'Ensalada tibia de quinoa, aguacate y huevo', desc:'Proteína completa + grasa + fibra', emoji:'🥗' },
];

const semaforoStyles: Record<string, { bg: string; border: string; badge: string; text: string; dot: string }> = {
  verde:    { bg:'bg-emerald-50', border:'border-emerald-200', badge:'bg-emerald-500', text:'text-emerald-700', dot:'bg-emerald-500' },
  amarillo: { bg:'bg-amber-50',   border:'border-amber-200',   badge:'bg-amber-500',   text:'text-amber-700',   dot:'bg-amber-500'   },
  rojo:     { bg:'bg-red-50',     border:'border-red-200',     badge:'bg-red-500',     text:'text-red-700',     dot:'bg-red-500'     },
};

function MealCard({ label, labelColor, data }: { label: string; labelColor: string; data: { name: string; desc: string; emoji: string } }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition">
      <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${labelColor}`}>{label}</div>
      <div className="text-3xl mb-2">{data.emoji}</div>
      <h4 className="font-semibold text-slate-900 mb-1">{data.name}</h4>
      <p className="text-xs text-slate-500">{data.desc}</p>
    </div>
  );
}

export default function MolecuDiet() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Food | null>(null);
  const [menu, setMenu] = useState<{ breakfast: (typeof BREAKFASTS)[number]; lunch: (typeof LUNCHES)[number]; dinner: (typeof DINNERS)[number] } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiCache = useRef<Map<string, Food>>(new Map());

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return FOODS.filter((f) => {
      const hay = normalize(`${f.name} ${f.category}`);
      return tokens.every((t) => hay.includes(t));
    }).slice(0, 6);
  }, [query]);

  const suggestionsList = useMemo(() => {
    if (!query.trim()) return FOODS.slice(0, 8);
    return filtered;
  }, [query, filtered]);

  const handleSelect = (food: Food) => {
    setSelected(food);
    setQuery(food.name);
    setShowSuggestions(false);
    setAiError(null);
  };

  const searchWithAI = async (term: string) => {
    const key = normalize(term);
    if (!key || aiLoading) return;
    setAiError(null);
    setShowSuggestions(false);

    const cached = aiCache.current.get(key);
    if (cached) {
      handleSelect(cached);
      return;
    }

    setSelected(null);
    setAiLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: term.trim() }),
        signal: controller.signal,
      });

      const text = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: `Respuesta inválida del servidor (HTTP ${res.status})` };
      }

      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      const food = data as Food;
      aiCache.current.set(key, food);
      handleSelect(food);
    } catch (e: any) {
      if (e?.name === 'AbortError') {
        setAiError('La búsqueda tardó demasiado. Intenta de nuevo o prueba otro alimento.');
      } else {
        setAiError(e?.message || 'No se pudo buscar con IA');
      }
    } finally {
      clearTimeout(timer);
      setAiLoading(false);
    }
  };

  const generateMenu = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setMenu({ breakfast: pick(BREAKFASTS), lunch: pick(LUNCHES), dinner: pick(DINNERS) });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-800 font-sans">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧬</span>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-slate-900">MolecuDiet</h1>
              <p className="text-xs text-slate-500 -mt-0.5">Nutrición molecular inteligente</p>
            </div>
          </div>
          <span className="hidden sm:inline-block text-xs font-medium px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Prototipo</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-16">
        <section className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Aplana tu glucosa con <span className="bg-gradient-to-r from-emerald-500 to-blue-600 bg-clip-text text-transparent">ciencia molecular</span>
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">Descubre el acompañante molecular ideal para cualquier alimento, genera menús diarios equilibrados y aprende qué combinaciones mantienen estable tu insulina.</p>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">🔬</span>
            <h3 className="text-xl font-bold text-slate-900">Calculadora de Combinaciones</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">Busca cualquier alimento. Si no está en la lista local, la IA lo analiza al momento.</p>
          <div className="relative max-w-xl">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input type="text" aria-label="Buscar alimento" value={query}
              onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); setAiError(null); }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  e.preventDefault();
                  if (filtered.length > 0) handleSelect(filtered[0]);
                  else searchWithAI(query);
                }
              }}
              placeholder="Ej. Plátano verde, remolacha, arroz, kale..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
            />
            {showSuggestions && (
              <ul className="absolute z-10 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                {suggestionsList.length > 0 ? suggestionsList.map((food) => (
                  <li key={food.id}>
                    <button onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelect(food)}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 transition">
                      <span className="text-xl">{food.emoji}</span>
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{food.name}</p>
                        <p className="text-xs text-slate-500">{food.category}</p>
                      </div>
                      <span className={`ml-auto w-2.5 h-2.5 rounded-full ${semaforoStyles[food.semaforo].dot}`} />
                    </button>
                  </li>
                )) : (
                  <li className="px-4 py-3 text-sm text-slate-500">
                    No está en la lista local. Búscalo con IA 👇
                  </li>
                )}
                {query.trim() && (
                  <li className="border-t border-slate-100">
                    <button onMouseDown={(e) => e.preventDefault()} onClick={() => searchWithAI(query)}
                      disabled={aiLoading}
                      className="w-full text-left px-4 py-3 hover:bg-emerald-50 flex items-center gap-3 transition disabled:opacity-60">
                      <span className="text-lg">🤖</span>
                      <div>
                        <p className="font-medium text-emerald-700 text-sm">
                          {aiLoading ? 'Buscando con IA...' : `Buscar "${query.trim()}" con IA`}
                        </p>
                        <p className="text-xs text-slate-500">Análisis molecular para cualquier alimento</p>
                      </div>
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>

          {aiError && (
            <div className="mt-4 max-w-xl bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex-1">{aiError}</span>
              <button
                onClick={() => searchWithAI(query)}
                disabled={aiLoading}
                className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60"
              >
                Reintentar
              </button>
            </div>
          )}

          {aiLoading && (
            <div className="mt-6 max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-600">Analizando con IA molecular... (máx. ~15 seg)</p>
            </div>
          )}

          {selected && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{selected.emoji}</span>
                    <div>
                      <h4 className="font-bold text-slate-900">{selected.name}</h4>
                      <p className="text-xs text-slate-500">{selected.category}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full border ${semaforoStyles[selected.semaforo].bg} ${semaforoStyles[selected.semaforo].text} ${semaforoStyles[selected.semaforo].border}`}>
                    {selected.semaforo.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{selected.explanation}</p>
              </div>
              <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-6">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Acompañante molecular ideal</p>
                <h4 className="font-bold text-slate-900 mb-3">{selected.companion}</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {selected.companionExamples.map((ex) => (
                    <span key={ex} className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">{ex}</span>
                  ))}
                </div>
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                  <p className="text-xs font-semibold text-blue-700 mb-1">💡 Tip molecular</p>
                  <p className="text-xs text-blue-800">{selected.molecularTip}</p>
                </div>
              </div>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">🍽️</span>
            <h3 className="text-xl font-bold text-slate-900">Generador de Menú Diario</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">Un menú ejemplo basado en el principio molecular: <span className="font-medium text-slate-800">proteína + grasa + carbohidrato inteligente</span>.</p>
          <button onClick={generateMenu}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition">
            ✨ Generar menú molecular
          </button>
          {menu && (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <MealCard label="Desayuno" labelColor="text-emerald-600" data={menu.breakfast} />
              <MealCard label="Almuerzo" labelColor="text-blue-600" data={menu.lunch} />
              <MealCard label="Cena" labelColor="text-indigo-600" data={menu.dinner} />
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">🚦</span>
            <h3 className="text-xl font-bold text-slate-900">Semáforo Molecular</h3>
          </div>
          <p className="text-sm text-slate-600 mb-6">Clasificación visual de combinaciones según su impacto en la glucosa y la insulina.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {SEMAFORO_DATA.map((s) => {
              const st = semaforoStyles[s.key];
              return (
                <div key={s.key} className={`rounded-2xl border ${st.border} ${st.bg} p-5`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-3 h-3 rounded-full ${st.dot}`} />
                    <h4 className={`font-bold ${st.text}`}>{s.title} — {s.subtitle}</h4>
                  </div>
                  <p className="text-xs text-slate-600 mb-3">{s.description}</p>
                  <ul className="space-y-2">
                    {s.items.map((item, i) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className={`mt-1 w-1.5 h-1.5 rounded-full ${st.dot} shrink-0`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-500">
        MolecuDiet · Prototipo educativo · No sustituye consejo médico
      </footer>
    </div>
  );
}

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
  { id:'arroz-blanco', name:'Arroz blanco', emoji:'🍚', category:'Carbohidrato refinado', semaforo:'amarillo', companion:'Grasas saludables + fibra', companionExamples:['Aguacate','Aceite de oliva','Verduras verdes','Chía'], explanation:'El arroz blanco tiene un índice glucémico alto (~73). Combinado con grasas saludables y fibra, el vaciamiento gástrico se ralentiza y la curva de glucosa se aplana.', molecularTip:'La grasa estimula GLP-1 y PYY, hormonas que frenan el vaciamiento gástrico. La fibra forma un gel que atrapa los carbohidratos.' },
  { id:'pan-blanco', name:'Pan blanco', emoji:'🍞', category:'Carbohidrato refinado', semaforo:'rojo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aguacate','Salmón','Verduras'], explanation:'El pan blanco dispara la glucosa rápidamente. Si lo consumes, acompáñalo siempre con proteína, grasa y fibra para reducir el pico.', molecularTip:'La proteína estimula la insulina de forma gradual y el glucagón modula la respuesta. La grasa enlentece el vaciamiento.' },
  { id:'pasta', name:'Pasta (al dente)', emoji:'🍝', category:'Carbohidrato', semaforo:'amarillo', companion:'Proteína + grasa saludable', companionExamples:['Pollo','Salmón','Aceite de oliva','Pesto'], explanation:'La pasta al dente tiene menor IG que la sobrecocida. Con proteína y grasa, el pico glucémico se modera.', molecularTip:'El almidón retrógrado (al dente) resiste la amilasa. La grasa y la proteína frenan el vaciamiento gástrico.' },
  { id:'papa', name:'Papa', emoji:'🥔', category:'Carbohidrato', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aceite de oliva','Ensalada','Yogur griego'], explanation:'La papa tiene IG alto cuando está cocida y caliente. Enfriada desarrolla almidón resistente. Acompáñala con proteína y grasa.', molecularTip:'El almidón resistente se fermenta en el colon produciendo butirato, que mejora la sensibilidad a la insulina.' },
  { id:'avena', name:'Avena', emoji:'🥣', category:'Carbohidrato complejo', semaforo:'verde', companion:'Proteína + grasa + antioxidantes', companionExamples:['Yogur griego','Almendras','Arándanos','Chía'], explanation:'La avena es rica en beta-glucanos, fibra soluble que forma un gel y ralentiza la absorción de glucosa.', molecularTip:'Los beta-glucanos aumentan la viscosidad intestinal, retrasan la absorción y mejoran la respuesta de GLP-1.' },
  { id:'platano-maduro', name:'Plátano maduro', emoji:'🍌', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Mantequilla de maní','Almendras','Yogur griego','Nueces'], explanation:'El plátano maduro tiene más azúcares libres. Combínalo con proteína o grasa para moderar el pico.', molecularTip:'La grasa y la proteína ralentizan el vaciamiento gástrico y reducen la velocidad de absorción de fructosa y glucosa.' },
  { id:'platano-verde', name:'Plátano verde', emoji:'🍌', category:'Carbohidrato / almidón resistente', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Aguacate','Frijoles','Carne magra'], explanation:'El plátano verde es rico en almidón resistente, que se comporta como fibra y produce menor pico glucémico que el maduro. Hervido y enfriado conserva más almidón resistente que frito o en puré caliente.', molecularTip:'El almidón resistente se fermenta en el colon y produce butirato, mejorando la sensibilidad a la insulina.' },
  { id:'yuca', name:'Yuca', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa saludable + fibra', companionExamples:['Huevo','Carne magra','Aguacate','Ensalada'], explanation:'La yuca es un tubérculo rico en almidón con IG moderado-alto cuando se cocina caliente. Acompáñala con proteína, grasa y fibra, y si la enfrías desarrolla algo de almidón resistente.', molecularTip:'El almidón resistente que se forma al enfriar la yuca se fermenta en el colon y modera la respuesta glucémica.' },
  { id:'ahuyama', name:'Ahuyama / Calabaza', emoji:'🎃', category:'Verdura / Carbohidrato suave', semaforo:'amarillo', companion:'Proteína + grasa saludable', companionExamples:['Huevo','Queso','Aceite de oliva','Almendras'], explanation:'La ahuyama o calabaza tiene carbohidratos suaves y fibra; su IG es moderado. Combínala con proteína y grasa para aplanar la curva.', molecularTip:'Sus carotenoides son liposolubles: la grasa mejora su absorción y enlentece el vaciamiento gástrico.' },
  { id:'manzana', name:'Manzana', emoji:'🍎', category:'Fruta', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Almendras','Mantequilla de maní','Yogur griego','Nueces'], explanation:'La manzana con cáscara aporta pectina, fibra soluble que modera la glucosa. Acompáñala con grasa o proteína.', molecularTip:'La pectina forma un gel que enlentece la absorción. Los polifenoles de la cáscara inhiben la alfa-glucosidasa.' },
  { id:'remolacha', name:'Remolacha', emoji:'🫜', category:'Verdura', semaforo:'amarillo', companion:'Proteína + grasa saludable + hoja verde', companionExamples:['Huevo','Aceite de oliva','Nueces','Espinaca'], explanation:'La remolacha cocida tiene un índice glucémico moderado por sus azúcares naturales. Con proteína, grasa y fibra su impacto glucémico se suaviza.', molecularTip:'Sus nitratos vegetales mejoran la función endotelial; la fibra y la grasa moderan la velocidad de absorción de sus azúcares.' },
  { id:'frijoles', name:'Frijoles negros', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Grasa saludable + vitamina C', companionExamples:['Aguacate','Aceite de oliva','Limón','Pimiento'], explanation:'Las leguminosas tienen IG bajo y alto contenido de fibra y proteína vegetal. Son un carbohidrato inteligente.', molecularTip:'La fibra fermentable produce ácidos grasos de cadena corta que mejoran la sensibilidad a la insulina.' },
  { id:'lentejas', name:'Lentejas', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Cereales integrales + verduras', companionExamples:['Arroz integral','Espinaca','Zanahoria','Aceite de oliva'], explanation:'Las lentejas combinan proteína vegetal y fibra. Con un cereal integral forman una proteína completa.', molecularTip:'La combinación leguminosa + cereal mejora el perfil de aminoácidos y mantiene estable la glucosa.' },
  { id:'pollo', name:'Pechuga de pollo', emoji:'🍗', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + fibra', companionExamples:['Quinoa','Brócoli','Batata','Ensalada'], explanation:'La proteína magra modera la respuesta glucémica y aporta saciedad. Acompáñala con carbohidrato integral y fibra.', molecularTip:'La proteína estimula la saciedad vía CCK y GLP-1, y ralentiza el vaciamiento gástrico.' },
  { id:'salmon', name:'Salmón', emoji:'🐟', category:'Proteína + omega-3', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Quinoa','Brócoli','Espinaca','Batata'], explanation:'El salmón aporta proteína y omega-3, que mejoran la sensibilidad a la insulina y reducen la inflamación.', molecularTip:'Los omega-3 EPA/DHA se incorporan a las membranas celulares y mejoran la señalización de la insulina.' },
  { id:'huevo', name:'Huevo', emoji:'🥚', category:'Proteína + grasa', semaforo:'verde', companion:'Verduras + carbohidrato integral', companionExamples:['Espinaca','Aguacate','Pan integral','Tomate'], explanation:'El huevo es una combinación natural de proteína y grasa que modera la glucosa.', molecularTip:'La colina y la luteína aportan beneficios metabólicos. La proteína activa GLP-1.' },
  { id:'aguacate', name:'Aguacate', emoji:'🥑', category:'Grasa saludable', semaforo:'verde', companion:'Carbohidrato + proteína', companionExamples:['Pan integral','Huevo','Arroz','Ensalada'], explanation:'El aguacate es rico en grasa monoinsaturada y fibra. Añadirlo a un carbohidrato aplana el pico glucémico.', molecularTip:'El ácido oleico mejora la sensibilidad a la insulina y la fibra ralentiza la absorción.' },
  { id:'aceite-oliva', name:'Aceite de oliva', emoji:'🫒', category:'Grasa saludable', semaforo:'verde', companion:'Carbohidratos + verduras', companionExamples:['Pan integral','Pasta','Ensalada','Arroz'], explanation:'El aceite de oliva virgen extra es grasa monoinsaturada con polifenoles antiinflamatorios.', molecularTip:'Los polifenoles (hidroxitirosol, oleocantal) reducen la inflamación y mejoran la sensibilidad a la insulina.' },
  { id:'almendras', name:'Almendras', emoji:'🌰', category:'Grasa + proteína vegetal', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Avena','Yogur griego','Plátano'], explanation:'Las almendras aportan grasa, proteína y magnesio. Combinadas con fruta moderan el pico glucémico.', molecularTip:'El magnesio es cofactor de la tirosina quinasa del receptor de insulina, mejorando la señalización.' },
  { id:'yogur-griego', name:'Yogur griego', emoji:'🥛', category:'Proteína + probióticos', semaforo:'verde', companion:'Fruta + fibra + grasa', companionExamples:['Arándanos','Almendras','Avena','Chía'], explanation:'El yogur griego aporta proteína y probióticos. Combínalo con fruta y fibra para un desayuno estable.', molecularTip:'Los probióticos modulan la microbiota intestinal y mejoran la sensibilidad a la insulina.' },
  { id:'brocoli', name:'Brócoli', emoji:'🥦', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aceite de oliva','Huevo'], explanation:'El brócoli aporta fibra, sulforafano y vitamina C. Es un acompañante ideal para cualquier proteína.', molecularTip:'El sulforafano activa la vía Nrf2, reduciendo el estrés oxidativo y mejorando la sensibilidad a la insulina.' },
  { id:'espinaca', name:'Espinaca', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Pollo'], explanation:'La espinaca aporta fibra, hierro, magnesio y folato. Ideal para acompañar proteínas.', molecularTip:'El magnesio y los nitratos vegetales mejoran la función endotelial y la sensibilidad a la insulina.' },
  { id:'zanahoria', name:'Zanahoria', emoji:'🥕', category:'Verdura', semaforo:'amarillo', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Hummus','Aguacate','Yogur griego'], explanation:'La zanahoria cocida tiene IG moderado. Cruda y con grasa, su impacto glucémico es menor.', molecularTip:'Los carotenoides son liposolubles: la grasa mejora su absorción y modera la respuesta glucémica.' },
  { id:'maiz', name:'Maíz', emoji:'🌽', category:'Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Frijoles','Aguacate','Pollo','Queso'], explanation:'El maíz tiene IG moderado. Combinado con proteína y grasa (como en los tacos) se modera el pico.', molecularTip:'La nixtamalización (cal) aumenta la biodisponibilidad de niacina y calcio, y modera el IG.' },
  { id:'jugo-naranja', name:'Jugo de naranja', emoji:'🧃', category:'Bebida azucarada natural', semaforo:'rojo', companion:'Fibra + proteína (mejor: fruta entera)', companionExamples:['Naranja entera','Yogur griego','Almendras','Avena'], explanation:'El jugo de naranja concentra azúcares libres sin fibra. Mejor consumir la fruta entera.', molecularTip:'Sin la matriz fibrosa de la fruta, la fructosa llega rápido al hígado y estimula la lipogénesis.' },
  { id:'cereal-azucarado', name:'Cereal azucarado', emoji:'🥣', category:'Ultraprocesado', semaforo:'rojo', companion:'Proteína + grasa + fibra', companionExamples:['Yogur griego','Almendras','Chía','Frutas del bosque'], explanation:'Los cereales azucarados disparan la glucosa y la insulina. Si los consumes, añade proteína y grasa.', molecularTip:'El azúcar añadido activa la vía de recompensa dopaminérgica y favorece el almacenamiento de grasa.' },
  { id:'refresco', name:'Refresco azucarado', emoji:'🥤', category:'Bebida ultraprocesada', semaforo:'rojo', companion:'Evitar — o acompañar con proteína y fibra', companionExamples:['Agua','Té verde','Agua con limón','Café sin azúcar'], explanation:'Los refrescos azucarados producen picos rápidos de glucosa e insulina. La mejor opción es evitarlos.', molecularTip:'La fructosa líquida se metaboliza en el hígado y estimula la síntesis de grasa hepática.' },
];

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

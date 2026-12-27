'use client';
import { useState, useMemo, useRef, type ReactNode } from 'react';
import { FOODS, SEMAFORO_DATA, BREAKFASTS, LUNCHES, DINNERS, type Food, type Semaforo, type Meal } from './foods';
import { getMolecular, plateBalance } from './molecular';

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const semaforoStyles: Record<string, { bg: string; border: string; badge: string; text: string; dot: string }> = {
  verde:    { bg:'bg-emerald-50', border:'border-emerald-200', badge:'bg-emerald-500', text:'text-emerald-700', dot:'bg-emerald-500' },
  amarillo: { bg:'bg-amber-50',   border:'border-amber-200',   badge:'bg-amber-500',   text:'text-amber-700',   dot:'bg-amber-500'   },
  rojo:     { bg:'bg-red-50',     border:'border-red-200',     badge:'bg-red-500',     text:'text-red-700',     dot:'bg-red-500'     },
};

const QUICK_FOODS = ['Pollo','Huevo','Arroz','Aguacate','Salmón','Lentejas','Brócoli','Avena','Espinaca','Atún','Frijoles','Quinoa'];

type PlateItem = { foodId: string; portion: number };

const PLATE_PRESETS: { name: string; ids: string[] }[] = [
  { name: 'Arroz equilibrado', ids: ['arroz-blanco', 'pollo', 'aguacate', 'brocoli'] },
  { name: 'Desayuno estable', ids: ['huevo', 'aguacate', 'pan-integral', 'espinaca'] },
  { name: 'Solo arroz blanco', ids: ['arroz-blanco'] },
  { name: 'Salmón + quinoa + brócoli', ids: ['salmon', 'quinoa', 'brocoli'] },
];

function IconSearch({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
}
function IconFlask({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 3h6" /><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" /></svg>);
}
function IconPlate({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></svg>);
}
function IconTraffic({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="7" y="2" width="10" height="20" rx="3" /><circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none" /></svg>);
}
function IconSparkles({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></svg>);
}
function IconRobot({ className = 'h-4 w-4' }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4" /><circle cx="9" cy="13.5" r="1" fill="currentColor" stroke="none" /><circle cx="15" cy="13.5" r="1" fill="currentColor" stroke="none" /><path d="M9 17h6" /></svg>);
}

function GlucoseChart({ semaforo }: { semaforo: Semaforo }) {
  const peakY = semaforo === 'rojo' ? 24 : semaforo === 'amarillo' ? 50 : 72;
  const spikeColor = semaforo === 'rojo' ? '#ef4444' : '#f59e0b';
  const spikePath = `M0,100 C28,100 36,${peakY} 76,${peakY} C116,${peakY} 126,100 176,100 L320,100`;
  const flatPath = 'M0,100 C40,100 56,88 96,87 C136,86 158,92 204,94 C246,96 284,96 320,96';
  const isBalanced = semaforo === 'verde';
  return (
    <div>
      <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="Curva de glucosa">
        <line x1="0" y1="100" x2="320" y2="100" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
        {!isBalanced && (
          <>
            <path d={spikePath} fill="none" stroke={spikeColor} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="76" cy={peakY} r="4" fill={spikeColor} />
          </>
        )}
        <path d={flatPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="96" cy="87" r="4" fill="#10b981" />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        {!isBalanced && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: spikeColor }} /> Sin acompañante
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> {isBalanced ? 'Curva estable' : 'Con acompañante molecular'}
        </span>
      </div>
    </div>
  );
}

function getSingleFoodExplanation(food: Food): string {
  const base = food.explanation.trim();
  const tip = food.molecularTip.trim();
  if (food.semaforo === 'verde') {
    return `${food.name} — semáforo verde. ${base} Su curva es casi plana: la glucosa sube poco y se mantiene estable. ${tip}`;
  }
  if (food.semaforo === 'amarillo') {
    return `${food.name} — semáforo amarillo. ${base} En la gráfica ves un pico moderado; al combinarlo con proteína, grasa saludable o fibra (curva verde), el pico se aplana. ${tip}`;
  }
  return `${food.name} — semáforo rojo. ${base} En la gráfica ves un pico pronunciado; al acompañarlo con proteína, grasa y fibra (curva verde), el pico se reduce. ${tip}`;
}

function getPlateExplanation(items: { food: Food; type: string }[], balance: ReturnType<typeof plateBalance>, effective: Semaforo): string {
  const names = items.map((i) => i.food.name).join(', ');
  const bufferParts: string[] = [];
  if (balance.hasProtein) bufferParts.push('proteína');
  if (balance.hasFat) bufferParts.push('grasa saludable');
  if (balance.hasFiber) bufferParts.push('fibra');
  if (effective === 'verde') {
    return `Tu plato combina ${names}. Al incluir ${bufferParts.join(' + ')}, el vaciamiento gástrico se ralentiza y la glucosa sube de forma casi plana.`;
  }
  if (effective === 'amarillo') {
    return `Tu plato combina ${names}. Incluye ${bufferParts.join(' + ')}: la curva muestra un pico moderado que se aplana parcialmente con esa combinación.`;
  }
  return `Tu plato combina ${names} sin proteína, grasa ni fibra suficientes: la curva muestra un pico pronunciado. Añade proteína, grasa saludable o fibra para aplanarlo.`;
}

function plateEffectiveSemaforo(plate: PlateItem[]): Semaforo {
  if (plate.length === 0) return 'verde';
  if (plate.length === 1) {
    const f = FOODS.find((x) => x.id === plate[0].foodId);
    return f?.semaforo || 'amarillo';
  }
  const types = plate
    .map((p) => {
      const f = FOODS.find((x) => x.id === p.foodId);
      return f ? getMolecular(p.foodId, f.semaforo).type : 'carb';
    });
  const bal = plateBalance(types);
  const hasCarb = types.includes('carb') || types.includes('fruit') || types.includes('ultra');
  if (!hasCarb) return 'verde';
  if (bal.balanced) return 'verde';
  if (bal.bufferCount >= 1) return 'amarillo';
  return 'rojo';
}

function plateGL(plate: PlateItem[]): { total: number; level: 'low' | 'medium' | 'high'; label: string } {
  const total = plate.reduce((sum, item) => {
    const food = FOODS.find((f) => f.id === item.foodId);
    if (!food) return sum;
    const mol = getMolecular(item.foodId, food.semaforo);
    const carbsInPortion = (mol.carbs || 0) * (item.portion / 100);
    return sum + (mol.gi || 0) * carbsInPortion / 100;
  }, 0);
  const rounded = Math.round(total * 10) / 10;
  if (total <= 10) return { total: rounded, level: 'low', label: 'baja' };
  if (total <= 19) return { total: rounded, level: 'medium', label: 'media' };
  return { total: rounded, level: 'high', label: 'alta' };
}

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${active ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>
      {icon}<span>{label}</span>
    </button>
  );
}

function MealCard({ label, labelColor, data, showRecipe }: { label: string; labelColor: string; data: Meal; showRecipe: boolean }) {
  const hasRecipe = showRecipe && Array.isArray(data.recipe) && data.recipe.length > 0;
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`text-[11px] font-semibold uppercase tracking-wide ${labelColor}`}>{label}</div>
        <span className="text-2xl">{data.emoji}</span>
      </div>
      <h4 className="mt-3 font-semibold leading-snug text-slate-900">{data.name}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{data.desc}</p>
      {hasRecipe && (
        <details className="group mt-4 rounded-xl border border-slate-200 bg-slate-50/60">
          <summary className="flex cursor-pointer items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 select-none">
            <span className="inline-flex items-center gap-1.5">👩‍🍳 Ver receta</span>
            <span className="text-slate-400 transition group-open:rotate-180">▾</span>
          </summary>
          <ol className="space-y-1.5 border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600">
            {data.recipe!.map((step, i) => (
              <li key={i} className="flex gap-2">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

export default function MolecuDiet() {
  const [tab, setTab] = useState<'calc' | 'menu'>('calc');
  const [query, setQuery] = useState('');
  const [plate, setPlate] = useState<PlateItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiCache = useRef<Map<string, Food>>(new Map());

  const [menu, setMenu] = useState<{ breakfast: Meal; lunch: Meal; dinner: Meal } | null>(null);
  const [menuMode, setMenuMode] = useState<'auto' | 'custom'>('auto');
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [menuSource, setMenuSource] = useState<string[] | null>(null);
  const [includeRecipes, setIncludeRecipes] = useState(false);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return FOODS.filter((f) => {
      const hay = normalize(`${f.name} ${f.category}`);
      return tokens.every((t) => hay.includes(t));
    }).slice(0, 8);
  }, [query]);

  const suggestionsList = useMemo(() => (query.trim() ? filtered : FOODS.slice(0, 8)), [query, filtered]);

  const addToPlate = (food: Food) => {
    setPlate((prev) => {
      if (prev.length >= 4) return prev;
      if (prev.some((p) => p.foodId === food.id)) return prev;
      return [...prev, { foodId: food.id, portion: 100 }];
    });
    setQuery('');
    setShowSuggestions(false);
    setAiError(null);
  };

  const removeFromPlate = (idx: number) => setPlate((prev) => prev.filter((_, i) => i !== idx));
  const updatePortion = (idx: number, portion: number) => setPlate((prev) => prev.map((p, i) => (i === idx ? { ...p, portion } : p)));
  const clearPlate = () => setPlate([]);

  const addPreset = (ids: string[]) => {
    const items: PlateItem[] = [];
    for (const id of ids) {
      if (FOODS.find((f) => f.id === id) && items.length < 4 && !items.some((x) => x.foodId === id)) {
        items.push({ foodId: id, portion: 100 });
      }
    }
    setPlate(items);
  };

  const searchWithAI = async (term: string) => {
    const key = normalize(term);
    if (!key || aiLoading) return;
    setAiError(null); setShowSuggestions(false);
    const cached = aiCache.current.get(key);
    if (cached) { addToPlate(cached); return; }
    setAiLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: term.trim() }), signal: controller.signal });
      const text = await res.text();
      let data: any = null;
      try { data = JSON.parse(text); } catch { data = { error: `Respuesta inválida (HTTP ${res.status})` }; }
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      const food = data as Food;
      aiCache.current.set(key, food);
      addToPlate(food);
    } catch (e: any) {
      if (e?.name === 'AbortError') setAiError('La búsqueda tardó demasiado. Intenta de nuevo.');
      else setAiError(e?.message || 'No se pudo buscar con IA');
    } finally { clearTimeout(timer); setAiLoading(false); }
  };

  // Derived plate data
  const plateFoods = plate.map((p) => FOODS.find((f) => f.id === p.foodId)).filter((f): f is Food => Boolean(f));
  const plateTypes = plateFoods.map((f) => getMolecular(f.id, f.semaforo).type);
  const balance = plateBalance(plateTypes);
  const effectiveSemaforo = plateEffectiveSemaforo(plate);
  const gl = plateGL(plate);
  const isSingle = plate.length === 1;
  const singleFood = isSingle ? plateFoods[0] : null;
  const singleMol = singleFood ? getMolecular(singleFood.id, singleFood.semaforo) : null;

  const allSynergies = plateFoods.flatMap((f) => {
    const m = getMolecular(f.id, f.semaforo);
    return (m.synergies || []).map((s) => ({ food: f.name, text: s }));
  });
  const allInhibitors = plateFoods.flatMap((f) => {
    const m = getMolecular(f.id, f.semaforo);
    return (m.inhibitors || []).map((s) => ({ food: f.name, text: s }));
  });
  const allHacks = plateFoods
    .map((f) => ({ food: f.name, text: getMolecular(f.id, f.semaforo).hack }))
    .filter((x): x is { food: string; text: string } => Boolean(x.text));

  // Menu helpers
  const addIngredient = (raw: string) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    setIngredients((prev) => {
      const next = [...prev];
      for (const p of parts) {
        const key = normalize(p);
        if (!next.some((x) => normalize(x) === key) && next.length < 12) next.push(p);
      }
      return next;
    });
    setIngredientInput('');
    setMenuError(null);
  };
  const removeIngredient = (idx: number) => { setIngredients((prev) => prev.filter((_, i) => i !== idx)); setMenuError(null); };
  const hasIngredient = (name: string) => ingredients.some((x) => normalize(x) === normalize(name));

  const generateMenu = async () => {
    setMenuError(null);
    if (menuMode === 'auto') {
      const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
      setMenu({ breakfast: pick(BREAKFASTS), lunch: pick(LUNCHES), dinner: pick(DINNERS) });
      setMenuSource(null);
      return;
    }
    if (ingredients.length === 0) { setMenuError('Agrega al menos un alimento para generar el menú.'); return; }
    setMenuLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch('/api/menu', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foods: ingredients, includeRecipes }), signal: controller.signal,
      });
      const text = await res.text();
      let data: any = null;
      try { data = JSON.parse(text); } catch { data = { error: `Respuesta inválida (HTTP ${res.status})` }; }
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      setMenu({ breakfast: data.breakfast, lunch: data.lunch, dinner: data.dinner });
      setMenuSource([...ingredients]);
    } catch (e: any) {
      if (e?.name === 'AbortError') setMenuError('La generación tardó demasiado. Intenta de nuevo.');
      else setMenuError(e?.message || 'No se pudo generar el menú');
    } finally { clearTimeout(timer); setMenuLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600" />
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-sm"><span className="text-lg leading-none">🧬</span></div>
              <div>
                <h1 className="text-base font-bold leading-tight tracking-tight text-slate-900">MolecuDiet</h1>
                <p className="text-[11px] leading-tight text-slate-500">Nutrición molecular inteligente</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Prototipo educativo</span>
          </div>
          <div className="pb-3">
            <nav className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200/70 bg-slate-100 p-1 sm:inline-grid sm:w-auto">
              <TabBtn active={tab === 'calc'} onClick={() => setTab('calc')} icon={<IconFlask />} label="Calculadora" />
              <TabBtn active={tab === 'menu'} onClick={() => setTab('menu')} icon={<IconPlate />} label="Menú" />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === 'calc' && (
          <section className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600">Calculadora</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Constructor de plato molecular</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Añade hasta 4 alimentos y ajusta las porciones. La app calcula la carga glucémica, el equilibrio molecular y la curva de glucosa del plato completo.</p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Añadir alimento</label>
              <div className="relative mt-2 max-w-xl">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><IconSearch /></span>
                <input type="text" aria-label="Buscar alimento" value={query}
                  onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); setAiError(null); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && query.trim()) { e.preventDefault(); if (filtered.length > 0) addToPlate(filtered[0]); else searchWithAI(query); } }}
                  placeholder="Ej. Arroz blanco, pollo, aguacate..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400" />
                {showSuggestions && (
                  <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                    {suggestionsList.length > 0 ? suggestionsList.map((food) => (
                      <li key={food.id}>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => addToPlate(food)} disabled={plate.length >= 4} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50 disabled:opacity-50">
                          <span className="text-xl">{food.emoji}</span>
                          <div><p className="text-sm font-medium text-slate-800">{food.name}</p><p className="text-xs text-slate-500">{food.category}</p></div>
                          <span className={`ml-auto h-2.5 w-2.5 rounded-full ${semaforoStyles[food.semaforo].dot}`} />
                        </button>
                      </li>
                    )) : (
                      <li className="px-4 py-3 text-sm text-slate-500">No está en la lista local. Búscalo con IA 👇</li>
                    )}
                    {query.trim() && (
                      <li className="border-t border-slate-100">
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => searchWithAI(query)} disabled={aiLoading || plate.length >= 4} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-emerald-50 disabled:opacity-60">
                          <span className="text-emerald-600"><IconRobot /></span>
                          <div><p className="text-sm font-medium text-emerald-700">{aiLoading ? 'Buscando con IA...' : `Buscar "${query.trim()}" con IA`}</p><p className="text-xs text-slate-500">Análisis molecular para cualquier alimento</p></div>
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Puedes añadir hasta 4 alimentos. El plato se evalúa como un conjunto.</p>
            </div>

            {/* PLATO MOLECULAR */}
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Plato molecular</p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">{plate.length} / 4 alimentos</h3>
                </div>
                {plate.length > 0 && (
                  <button onClick={clearPlate} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Vaciar</button>
                )}
              </div>

              {plate.length === 0 ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
                    Añade alimentos desde el buscador para construir tu plato molecular.
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Prueba un plato de ejemplo</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PLATE_PRESETS.map((p) => (
                        <button key={p.name} onClick={() => addPreset(p.ids)} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700">
                          + {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-4 space-y-2">
                    {plate.map((item, idx) => {
                      const food = FOODS.find((f) => f.id === item.foodId);
                      if (!food) return null;
                      const st = semaforoStyles[food.semaforo];
                      return (
                        <div key={item.foodId} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{food.emoji}</span>
                            <span className="text-sm font-semibold text-slate-800">{food.name}</span>
                            <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                            <span className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${st.bg} ${st.text} ${st.border}`}>{food.semaforo.toUpperCase()}</span>
                            <button onClick={() => removeFromPlate(idx)} aria-label={`Quitar ${food.name}`} className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300">×</button>
                          </div>
                          <div className="mt-2 flex items-center gap-3">
                            <input type="range" min={30} max={300} step={10} value={item.portion} onChange={(e) => updatePortion(idx, Number(e.target.value))} className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500" />
                            <span className="w-12 text-right text-xs font-medium tabular-nums text-slate-600">{item.portion} g</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Resumen del plato */}
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {/* Balance */}
                    <div className={`rounded-xl border p-3 ${balance.balanced ? 'border-emerald-200 bg-emerald-50' : balance.bufferCount >= 1 ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">Equilibrio molecular</p>
                      <p className={`mt-1 text-sm font-semibold ${balance.balanced ? 'text-emerald-700' : balance.bufferCount >= 1 ? 'text-amber-700' : 'text-red-700'}`}>
                        {balance.balanced ? '✅ Equilibrado' : balance.bufferCount >= 1 ? '⚠️ Parcial' : '🚨 Solo carbohidratos'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasProtein ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Proteína</span>
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasFat ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Grasa saludable</span>
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasFiber ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Fibra</span>
                      </div>
                    </div>

                    {/* Carga glucémica */}
                    <div className={`rounded-xl border p-3 ${gl.level === 'low' ? 'border-emerald-200 bg-emerald-50' : gl.level === 'medium' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">Carga glucémica total</p>
                      <p className={`mt-1 text-2xl font-bold tabular-nums ${gl.level === 'low' ? 'text-emerald-700' : gl.level === 'medium' ? 'text-amber-700' : 'text-red-700'}`}>{gl.total}</p>
                      <p className="mt-1 text-[11px] text-slate-600">Categoría: <span className="font-semibold">{gl.label}</span> · CG = Σ(IG × carbohidratos / 100). Menos de 10 es baja; 11–19 media; ≥20 alta.</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {aiError && (
              <div className="flex max-w-2xl flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
                <span className="flex-1">{aiError}</span>
                <button onClick={() => searchWithAI(query)} disabled={aiLoading} className="self-start rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:self-auto">Reintentar</button>
              </div>
            )}

            {aiLoading && (
              <div className="flex max-w-2xl items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                <p className="text-sm text-slate-600">Analizando con IA molecular... (máx. ~15 seg)</p>
              </div>
            )}

            {/* ANÁLISIS DEL PLATO */}
            {plate.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Análisis del plato</h3>

                {isSingle && singleFood && singleMol ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3"><span className="text-3xl">{singleFood.emoji}</span><div><h4 className="font-bold text-slate-900">{singleFood.name}</h4><p className="text-xs text-slate-500">{singleFood.category}</p></div></div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[singleFood.semaforo].bg} ${semaforoStyles[singleFood.semaforo].text} ${semaforoStyles[singleFood.semaforo].border}`}>{singleFood.semaforo.toUpperCase()}</span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-600">{singleFood.explanation}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">IG ≈ {singleMol.gi}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{singleMol.carbs} g carbohidratos / 100 g</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">Acompañante molecular ideal</p>
                      <h4 className="mt-1 font-bold text-slate-900">{singleFood.companion}</h4>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {singleFood.companionExamples.map((ex) => (<span key={ex} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">{ex}</span>))}
                      </div>
                      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                        <p className="text-[11px] font-semibold text-blue-700">Tip molecular</p>
                        <p className="mt-1 text-xs leading-relaxed text-blue-800">{singleFood.molecularTip}</p>
                      </div>
                    </div>

                    {/* Hack */}
                    {singleMol.hack && (
                      <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-5 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-700">🔬 Hack molecular de preparación</p>
                        <p className="mt-2 text-sm leading-relaxed text-purple-900">{singleMol.hack}</p>
                      </div>
                    )}

                    {/* Sinergias / inhibidores */}
                    {(singleMol.synergies?.length || singleMol.inhibitors?.length) && (
                      <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Matriz molecular</p>
                        {singleMol.synergies && singleMol.synergies.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-emerald-700">🔗 Potencia la absorción</p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600">
                              {singleMol.synergies.map((s, i) => (<li key={i}>• {s}</li>))}
                            </ul>
                          </div>
                        )}
                        {singleMol.inhibitors && singleMol.inhibitors.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-red-700">⚠️ Evita combinarlo con</p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600">
                              {singleMol.inhibitors.map((s, i) => (<li key={i}>• {s}</li>))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Curva */}
                    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm md:col-span-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Curva de glucosa estimada</p>
                          <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto de {singleFood.name}</h4>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[singleFood.semaforo].bg} ${semaforoStyles[singleFood.semaforo].text} ${semaforoStyles[singleFood.semaforo].border}`}>{singleFood.semaforo.toUpperCase()}</span>
                      </div>
                      <p className="mt-3 max-w-3xl text-xs leading-relaxed text-slate-600">{getSingleFoodExplanation(singleFood)}</p>
                      <div className="mt-4"><GlucoseChart semaforo={singleFood.semaforo} /></div>
                    </div>
                  </div>
                ) : (
                  // Multi-food view
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Componentes del plato</p>
                      <ul className="mt-3 space-y-2">
                        {plateFoods.map((f) => {
                          const mol = getMolecular(f.id, f.semaforo);
                          const portionItem = plate.find((p) => p.foodId === f.id)!;
                          const glItem = Math.round(((mol.gi || 0) * ((mol.carbs || 0) * (portionItem.portion / 100)) / 100) * 10) / 10;
                          return (
                            <li key={f.id} className="flex items-center gap-2 text-sm">
                              <span className="text-lg">{f.emoji}</span>
                              <span className="font-medium text-slate-800">{f.name}</span>
                              <span className="text-xs text-slate-400">· {portionItem.portion} g</span>
                              <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">CG {glItem}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Curva de glucosa estimada</p>
                      <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto del plato combinado</h4>
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">{getPlateExplanation(plateFoods.map((f) => ({ food: f, type: getMolecular(f.id, f.semaforo).type })), balance, effectiveSemaforo)}</p>
                      <div className="mt-4"><GlucoseChart semaforo={effectiveSemaforo} /></div>
                    </div>

                    {(allSynergies.length > 0 || allHacks.length > 0) && (
                      <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-6 shadow-sm md:col-span-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-700">Secretos moleculares del plato</p>
                        {allHacks.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-purple-900">🔬 Hacks de preparación</p>
                            <ul className="mt-1 space-y-1.5 text-xs text-purple-900">
                              {allHacks.map((h, i) => (<li key={i}><span className="font-medium">{h.food}:</span> {h.text}</li>))}
                            </ul>
                          </div>
                        )}
                        {allSynergies.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-emerald-700">🔗 Sinergias detectadas</p>
                            <ul className="mt-1 space-y-1.5 text-xs text-slate-700">
                              {allSynergies.map((s, i) => (<li key={i}><span className="font-medium">{s.food}:</span> potenciar con {s.text}</li>))}
                            </ul>
                          </div>
                        )}
                        {allInhibitors.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-red-700">⚠️ Evita combinar</p>
                            <ul className="mt-1 space-y-1.5 text-xs text-slate-700">
                              {allInhibitors.map((s, i) => (<li key={i}><span className="font-medium">{s.food}:</span> {s.text}</li>))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {tab === 'menu' && (
          <section className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600">Menú diario</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tu día molecular</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Un ejemplo de desayuno, almuerzo y cena construido con el principio: proteína + grasa + carbohidrato inteligente. Puedes generarlo al azar o usar tus propios alimentos, y añadir recetas de preparación.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Proteína','Grasa saludable','Carbohidrato inteligente','Fibra'].map((c) => (<span key={c} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">{c}</span>))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex w-full rounded-xl border border-slate-200/70 bg-slate-100 p-1 sm:w-auto">
                <button onClick={() => { setMenuMode('auto'); setMenuError(null); }} className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'auto' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>🎲 100% automático</button>
                <button onClick={() => { setMenuMode('custom'); setMenuError(null); }} className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'custom' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>🥕 Con mis alimentos</button>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm hover:border-emerald-300">
                <input type="checkbox" checked={includeRecipes} onChange={(e) => setIncludeRecipes(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                👩‍🍳 Incluir receta de preparación
              </label>
            </div>

            {menuMode === 'custom' && (
              <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tus alimentos</label>
                {ingredients.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ingredients.map((ing, i) => (
                      <span key={ing + i} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 py-1 pl-2.5 pr-1 text-xs font-medium text-emerald-700">
                        {ing}
                        <button onClick={() => removeIngredient(i)} aria-label={`Quitar ${ing}`} className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-200 text-emerald-800 hover:bg-emerald-300">×</button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex max-w-xl gap-2">
                  <input type="text" value={ingredientInput} onChange={(e) => setIngredientInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addIngredient(ingredientInput); } }} placeholder="Ej. pollo, arroz, aguacate..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400" />
                  <button onClick={() => addIngredient(ingredientInput)} disabled={!ingredientInput.trim()} className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40">Añadir</button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Pulsa Enter o coma para añadir. Puedes agregar hasta 12 alimentos.</p>
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Sugerencias rápidas</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK_FOODS.map((q) => {
                      const added = hasIngredient(q);
                      return (
                        <button key={q} onClick={() => addIngredient(q)} disabled={added} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${added ? 'cursor-default border-slate-200 bg-slate-100 text-slate-400' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'}`}>{added ? `✓ ${q}` : `+ ${q}`}</button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div>
              <button onClick={generateMenu} disabled={menuLoading} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.98] disabled:opacity-60">
                {menuLoading ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" /> Generando...</>) : (<><IconSparkles /> {menuMode === 'auto' ? (menu ? 'Generar otro menú' : 'Generar menú molecular') : 'Generar menú con mis alimentos'}</>)}
              </button>
            </div>

            {menuError && (
              <div className="flex max-w-2xl flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
                <span className="flex-1">{menuError}</span>
                <button onClick={generateMenu} disabled={menuLoading} className="self-start rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:self-auto">Reintentar</button>
              </div>
            )}

            {menu ? (
              <>
                {menuSource && menuSource.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold uppercase tracking-wide text-slate-400">Generado con:</span>
                    {menuSource.map((f) => (<span key={f} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-emerald-700">{f}</span>))}
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-3">
                  <MealCard label="Desayuno" labelColor="text-emerald-600" data={menu.breakfast} showRecipe={includeRecipes} />
                  <MealCard label="Almuerzo" labelColor="text-blue-600" data={menu.lunch} showRecipe={includeRecipes} />
                  <MealCard label="Cena" labelColor="text-indigo-600" data={menu.dinner} showRecipe={includeRecipes} />
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
                {menuMode === 'auto' ? 'Pulsa el botón para generar una propuesta diaria.' : 'Agrega tus alimentos arriba y pulsa el botón para generar un menú molecular.'}
              </div>
            )}
          </section>
        )}

        <section className="mt-14 border-t border-slate-200/70 pt-10">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600"><IconTraffic className="h-4 w-4" /></span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600">Referencia permanente</p>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Semáforo molecular</h2>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Clasificación visual de combinaciones según su impacto en la glucosa y la insulina. Consúltala siempre que quieras.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {SEMAFORO_DATA.map((s) => {
              const st = semaforoStyles[s.key];
              return (
                <div key={s.key} className={`rounded-2xl border p-5 ${st.border} ${st.bg}`}>
                  <div className="flex items-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${st.dot}`} />
                    <h4 className={`text-sm font-bold ${st.text}`}>{s.title} — {s.subtitle}</h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.description}</p>
                  <ul className="mt-4 space-y-2">
                    {s.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200/70 bg-white p-5 text-xs leading-relaxed text-slate-500">
            Nota: la clasificación es orientativa y educativa. El impacto real depende de porciones, preparación, contexto de la comida y metabolismo individual. No sustituye consejo médico.
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500">MolecuDiet · Prototipo educativo · No sustituye consejo médico</footer>
    </div>
  );
}

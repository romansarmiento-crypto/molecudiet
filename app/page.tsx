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
  const

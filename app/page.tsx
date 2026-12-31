'use client';
import { useState, useMemo, useRef, useEffect, Suspense, type ReactNode } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { FOODS, SEMAFORO_DATA, BREAKFASTS, LUNCHES, DINNERS, MEAL_BIO_TAGS, type Food, type Semaforo, type Meal } from './foods';
import {
  getMolecular, plateBalance, getBestTime, computePlateScore,
  PROFILES, PROFILE_CATEGORIES, ALL_TAGS, TAG_LABELS,
  type BioTag, type ProfileId, type ProfileCategory, type PlateScore,
} from './molecular';
import {
  loadSavedPlates, persistSavedPlates, makeId, shoppingGroup, SHOPPING_ORDER,
  type SavedPlate,
} from './storage';
import { LESSONS, LESSON_CATEGORIES, type LessonCategory } from './lessons';
import { SOURCES, sourceUrl } from './sources';
import { MAIN_CATEGORIES, NUTRIENT_DATA, getWeightState, type MainCategoryId } from './nutrition';
import { IconSearch, IconFlask, IconPlate, IconTraffic, IconSparkles, IconRobot, IconCart, IconBook } from './components/Icons';
import { GlucoseChart, GlucoseCompareChart } from './components/Charts';
import { getPortionMeta } from './portions';

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const semaforoStyles: Record<string, { bg: string; border: string; badge: string; text: string; dot: string }> = {
  verde:    { bg:'bg-emerald-50', border:'border-emerald-200', badge:'bg-emerald-500', text:'text-emerald-700', dot:'bg-emerald-500' },
  amarillo: { bg:'bg-amber-50',   border:'border-amber-200',   badge:'bg-amber-500',   text:'text-amber-700',   dot:'bg-amber-500'   },
  rojo:     { bg:'bg-red-50',     border:'border-red-200',     badge:'bg-red-500',     text:'text-red-700',     dot:'bg-red-500'     },
};

const QUICK_FOODS = ['Pollo','Huevo','Arroz','Aguacate','Salmón','Lentejas','Brócoli','Avena','Espinaca','Atún','Frijoles','Quinoa'];
const MAX_PLATE_ITEMS = 10;

type PlateItem = { foodId: string; portion: number };

const PLATE_PRESETS: { name: string; ids: string[] }[] = [
  { name: 'Arroz equilibrado', ids: ['arroz-blanco', 'pollo', 'aguacate', 'brocoli'] },
  { name: 'Desayuno estable', ids: ['huevo', 'aguacate', 'pan-integral', 'espinaca'] },
  { name: 'Solo arroz blanco', ids: ['arroz-blanco'] },
  { name: 'Salmón + quinoa + brócoli', ids: ['salmon', 'quinoa', 'brocoli'] },
];

function getSingleFoodExplanation(food: Food): string {
  const base = food.explanation.trim();
  const tip = food.molecularTip.trim();
  if (food.semaforo === 'verde') return `${food.name} — semáforo verde. ${base} Su curva es casi plana: la glucosa sube poco y se mantiene estable. ${tip}`;
  if (food.semaforo === 'amarillo') return `${food.name} — semáforo amarillo. ${base} En la gráfica ves un pico moderado; al combinarlo con proteína, grasa saludable o fibra (curva verde), el pico se aplana. ${tip}`;
  return `${food.name} — semáforo rojo. ${base} En la gráfica ves un pico pronunciado; al acompañarlo con proteína, grasa y fibra (curva verde), el pico se reduce. ${tip}`;
}

function getPlateExplanation(items: { food: Food; type: string }[], balance: ReturnType<typeof plateBalance>, effective: Semaforo): string {
  const names = items.map((i) => i.food.name).join(', ');
  const bufferParts: string[] = [];
  if (balance.hasProtein) bufferParts.push('proteína');
  if (balance.hasFat) bufferParts.push('grasa saludable');
  if (balance.hasFiber) bufferParts.push('fibra');
  if (effective === 'verde') return `Tu plato combina ${names}. Al incluir ${bufferParts.join(' + ')}, el vaciamiento gástrico se ralentiza y la glucosa sube de forma casi plana.`;
  if (effective === 'amarillo') return `Tu plato combina ${names}. Incluye ${bufferParts.join(' + ')}: la curva muestra un pico moderado que se aplana parcialmente.`;
  return `Tu plato combina ${names} sin proteína, grasa ni fibra suficientes: la curva muestra un pico pronunciado. Añade proteína, grasa saludable o fibra para aplanarlo.`;
}

function plateEffectiveSemaforo(plate: PlateItem[]): Semaforo {
  if (plate.length === 0) return 'verde';
  if (plate.length === 1) {
    const f = FOODS.find((x) => x.id === plate[0].foodId);
    return f?.semaforo || 'amarillo';
  }
  const types = plate.map((p) => { const f = FOODS.find((x) => x.id === p.foodId); return f ? getMolecular(p.foodId, f.semaforo).type : 'carb'; });
  const tags = plate.flatMap((p) => { const f = FOODS.find((x) => x.id === p.foodId); return f ? getMolecular(p.foodId, f.semaforo).tags : []; });
  const bal = plateBalance(types, tags);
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

function plateBestTime(plate: PlateItem[]): { info: ReturnType<typeof getBestTime>; governing: string } {
  if (plate.length === 0) return { info: getBestTime('protein', 0, 'verde'), governing: '' };
  const items = plate.map((p) => {
    const f = FOODS.find((x) => x.id === p.foodId);
    if (!f) return null;
    const mol = getMolecular(p.foodId, f.semaforo);
    const gl = mol.gi * (mol.carbs * (p.portion / 100)) / 100;
    return { food: f, mol, gl };
  }).filter((x): x is NonNullable<typeof x> => Boolean(x));
  if (items.length === 0) return { info: getBestTime('protein', 0, 'verde'), governing: '' };
  const highest = items.reduce((max, cur) => cur.gl > max.gl ? cur : max, items[0]);
  if (highest.gl < 3) {
    return { info: { time: 'anytime', label: 'Cualquier hora', message: 'Este plato no tiene un impacto glucémico relevante. Puede consumirse a cualquier hora.' }, governing: '' };
  }
  return { info: getBestTime(highest.mol.type, highest.mol.gi, highest.food.semaforo), governing: highest.food.name };
}

function estimatePeak(plate: PlateItem[]): number {
  let totalGL = 0, maxGI = 0;
  const types: string[] = [];
  const tags = new Set<string>();
  for (const item of plate) {
    const food = FOODS.find((f) => f.id === item.foodId);
    if (!food) continue;
    const mol = getMolecular(item.foodId, food.semaforo);
    const gl = (mol.gi || 0) * ((mol.carbs || 0) * (item.portion / 100)) / 100;
    totalGL += gl;
    maxGI = Math.max(maxGI, mol.gi || 0);
    types.push(mol.type);
    mol.tags.forEach((t) => tags.add(t));
  }
  const hasProtein = types.includes('protein') || tags.has('proteina');
  const hasFat = types.includes('fat') || tags.has('grasa-saludable') || tags.has('omega-3');
  const hasFiber = types.includes('fiber') || types.includes('veggie') || types.includes('fruit') || tags.has('fibra');
  const basePeak = Math.min(100, totalGL * 2.5 + maxGI * 0.3);
  let buffer = 0;
  if (hasProtein) buffer += 0.15;
  if (hasFat) buffer += 0.2;
  if (hasFiber) buffer += 0.25;
  const peak = basePeak * (1 - Math.min(0.6, buffer));
  return Math.max(5, Math.min(100, Math.round(peak)));
}

function getMainCategoryFoods(catId: MainCategoryId): { food: Food; amount: string }[] {
  const items = FOODS.map((food) => {
    const n = NUTRIENT_DATA[food.id] || {};
    return { food, n, mol: getMolecular(food.id, food.semaforo) };
  });

  let filtered = items;
  let sortFn: (a: typeof items[0], b: typeof items[0]) => number;
  let amountFn: (x: typeof items[0]) => string;

  if (catId === 'proteina') {
    filtered = items.filter((x) => (x.n.proteinG || 0) > 0);
    sortFn = (a, b) => ((b.n.proteinG || 0) * (b.n.proteinQuality || 0)) - ((a.n.proteinG || 0) * (a.n.proteinQuality || 0));
    amountFn = (x) => `${x.n.proteinG} g proteína (calidad ${Math.round((x.n.proteinQuality || 0) * 100)}%)`;
  } else if (catId === 'carbohidratos-complejos') {
    filtered = items.filter((x) => (x.n.carbComplexG || 0) > 0);
    sortFn = (a, b) => (b.n.carbComplexG || 0) - (a.n.carbComplexG || 0);
    amountFn = (x) => `${x.n.carbComplexG} g carbohidratos complejos`;
  } else if (catId === 'grasas-saludables') {
    filtered = items.filter((x) => (x.n.healthyFatG || 0) > 0);
    sortFn = (a, b) => (b.n.healthyFatG || 0) - (a.n.healthyFatG || 0);
    amountFn = (x) => `${x.n.healthyFatG} g grasa saludable`;
  } else if (catId === 'frutas-frescas') {
    filtered = items.filter((x) => x.n.isFreshFruit);
    sortFn = (a, b) => (a.mol.gi || 0) - (b.mol.gi || 0);
    amountFn = (x) => `IG ≈ ${x.mol.gi} · ${x.mol.carbs} g carbohidratos`;
  } else {
    filtered = items.filter((x) => (x.n.fiberG || 0) > 0);
    sortFn = (a, b) => (b.n.fiberG || 0) - (a.n.fiberG || 0);
    amountFn = (x) => `${x.n.fiberG} g fibra`;
  }

  return filtered.sort(sortFn).map((x) => ({ food: x.food, amount: amountFn(x) }));
}

function suggestProfiles(data: { sex: '' | 'F' | 'M'; age: number; height: number; waist: number }): { id: ProfileId; reason: string }[] {
  const out: { id: ProfileId; reason: string }[] = [];
  if (!data.sex || !data.age || !data.height || !data.waist) return out;
  const whtr = data.waist / data.height;
  if (whtr > 0.5) {
    out.push({ id: 'insulina', reason: 'Circunferencia abdominal elevada respecto a la estatura (riesgo de resistencia a la insulina).' });
    out.push({ id: 'diabetes2', reason: 'Mayor riesgo metabólico por adiposidad central.' });
    out.push({ id: 'higado', reason: 'La adiposidad central se asocia a hígado graso.' });
    out.push({ id: 'cardiovascular', reason: 'La adiposidad central aumenta el riesgo cardiovascular.' });
  }
  if (data.age >= 50 && data.sex === 'F') {
    out.push({ id: 'menopausia', reason: 'Etapa perimenopáusica: priorizar calcio, vitamina D y proteína.' });
    out.push({ id: 'osea', reason: 'Mayor riesgo de pérdida ósea tras la menopausia.' });
  }
  if (data.age >= 50 && data.sex === 'M') {
    out.push({ id: 'hormonal-m', reason: 'Cambios hormonales masculinos con la edad.' });
    out.push({ id: 'cardiovascular', reason: 'El riesgo cardiovascular aumenta con la edad.' });
  }
  if (data.age >= 65) {
    out.push({ id: 'sarcopenia', reason: 'Mayor riesgo de pérdida de masa muscular.' });
    out.push({ id: 'osea', reason: 'Mayor riesgo de osteoporosis.' });
  }
  if (data.age >= 40 && data.age < 65 && data.sex === 'F') {
    out.push({ id: 'spm', reason: 'Puede ayudar a manejar síntomas premenstruales.' });
  }
  if (out.length === 0) {
    out.push({ id: 'insulina', reason: 'Perfil metabólico general para mejorar la sensibilidad a la insulina.' });
  }
  const seen = new Set<ProfileId>();
  return out.filter((x) => { if (seen.has(x.id)) return false; seen.add(x.id); return true; });
}

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition-all sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
        active
          ? 'bg-gradient-to-br from-emerald-500 to-blue-600 text-white shadow-md shadow-emerald-500/20'
          : 'text-slate-500 hover:bg-white hover:text-slate-800 hover:shadow-sm'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function MealCard({ label, labelColor, data, showRecipe }: { label: string; labelColor: string; data: Meal; showRecipe: boolean }) {
  const hasRecipe = showRecipe && Array.isArray(data.recipe) && data.recipe.length > 0;
  return (
    <div className="hover-lift rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`text-[11px] font-bold uppercase tracking-wider ${labelColor}`}>{label}</div>
        <span className="text-2xl">{data.emoji}</span>
      </div>
      <h4 className="mt-3 font-semibold leading-snug text-slate-900">{data.name}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{data.desc}</p>
      {hasRecipe && (
        <details className="group mt-4 rounded-2xl border border-slate-200 bg-slate-50/60">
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

function SectionHero({ eyebrow, title, children, accent = 'emerald' }: { eyebrow: string; title: string; children?: ReactNode; accent?: string }) {
  const accentMap: Record<string, string> = {
    emerald: 'text-emerald-600',
    blue: 'text-blue-600',
    purple: 'text-purple-600',
    amber: 'text-amber-600',
  };
  return (
    <div className="relative">
      <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${accentMap[accent] || accentMap.emerald}`}>{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{children}</p>}
    </div>
  );
}

function MolecuDiet() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = searchParams.get('tab');
  const tab: 'calc' | 'menu' | 'compras' | 'aprende' =
    tabParam === 'menu' || tabParam === 'compras' || tabParam === 'aprende' ? tabParam : 'calc';
  const setTab = (t: 'calc' | 'menu' | 'compras' | 'aprende') => {
    if (t === tab) return;
    router.push(`${pathname}?tab=${t}`, { scroll: false });
  };
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiCache = useRef<Map<string, Food>>(new Map());
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const [profile, setProfile] = useState<ProfileId | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileCat, setProfileCat] = useState<ProfileCategory>('glucosa');
  const [tagFilter, setTagFilter] = useState<BioTag | null>(null);
  const [mainCat, setMainCat] = useState<MainCategoryId | null>(null);

  // Formulario de sugerencia de perfil
  const [bioSex, setBioSex] = useState<'' | 'F' | 'M'>('');
  const [bioAge, setBioAge] = useState('');
  const [bioHeight, setBioHeight] = useState('');
  const [bioWaist, setBioWaist] = useState('');
  const [suggestion, setSuggestion] = useState<{ id: ProfileId; reason: string }[]>([]);

  const [plateA, setPlateA] = useState<PlateItem[]>([]);
  const [plateB, setPlateB] = useState<PlateItem[]>([]);
  const [plateHydrated, setPlateHydrated] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [editing, setEditing] = useState<'A' | 'B'>('A');

  const [menu, setMenu] = useState<{ breakfast: Meal; lunch: Meal; dinner: Meal } | null>(null);
  const [menuMode, setMenuMode] = useState<'auto' | 'custom'>('auto');
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [menuSource, setMenuSource] = useState<string[] | null>(null);
  const [includeRecipes, setIncludeRecipes] = useState(false);

  const [savedPlates, setSavedPlates] = useState<SavedPlate[]>([]);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [shoppingSourcesSelected, setShoppingSourcesSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [lessonCat, setLessonCat] = useState<LessonCategory | 'todas'>('todas');

  const activePlate = compareMode ? (editing === 'A' ? plateA : plateB) : plateA;

  useEffect(() => { setSavedPlates(loadSavedPlates()); }, []);

  // Fix #18: hidratar alimentos IA + plato A/B desde localStorage al montar
  useEffect(() => {
    try {
      const rawAi = window.localStorage.getItem('molecudiet_ai_foods_v1');
      if (rawAi) {
        const parsed = JSON.parse(rawAi);
        if (Array.isArray(parsed)) {
          for (const f of parsed) {
            if (f && f.id && !FOODS.some((x) => x.id === f.id)) FOODS.push(f);
          }
        }
      }
      const rawA = window.localStorage.getItem('molecudiet_plate_a_v1');
      if (rawA) {
        const parsed = JSON.parse(rawA);
        if (Array.isArray(parsed)) setPlateA(parsed);
      }
      const rawB = window.localStorage.getItem('molecudiet_plate_b_v1');
      if (rawB) {
        const parsed = JSON.parse(rawB);
        if (Array.isArray(parsed)) setPlateB(parsed);
      }
    } catch {}
    setPlateHydrated(true);
  }, []);

  // Fix #18: persistir plato A en localStorage (solo después de hidratar)
  useEffect(() => {
    if (!plateHydrated) return;
    try { window.localStorage.setItem('molecudiet_plate_a_v1', JSON.stringify(plateA)); } catch {}
  }, [plateA, plateHydrated]);

  // Fix #18: persistir plato B en localStorage (solo después de hidratar)
  useEffect(() => {
    if (!plateHydrated) return;
    try { window.localStorage.setItem('molecudiet_plate_b_v1', JSON.stringify(plateB)); } catch {}
  }, [plateB, plateHydrated]);
  

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) setShowSuggestions(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query);
    let base = FOODS;
    if (tagFilter) base = FOODS.filter((f) => getMolecular(f.id, f.semaforo).tags.includes(tagFilter));
  if (!q) return tagFilter ? base : [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return base.filter((f) => {
      const hay = normalize(`${f.name} ${f.category}`);
      return tokens.every((t) => hay.includes(t));
    }).slice(0, 8);
  }, [query, tagFilter]);

  const suggestionsList = useMemo(() => (query.trim() || tagFilter ? filtered : FOODS.slice(0, 8)), [query, filtered, tagFilter]);
  const listVisible = showSuggestions;

  const applyToActive = (updater: (prev: PlateItem[]) => PlateItem[]) => {
    if (compareMode && editing === 'B') setPlateB(updater);
    else setPlateA(updater);
  };

  const addToPlate = (food: Food) => {
    applyToActive((prev) => {
      if (prev.length >= MAX_PLATE_ITEMS) return prev;
      if (prev.some((p) => p.foodId === food.id)) return prev;
      return [...prev, { foodId: food.id, portion: getPortionMeta(food.id).defaultG }];
    });
    setQuery(''); setShowSuggestions(false); setAiError(null);
  };

  const removeFromPlate = (idx: number) => applyToActive((prev) => prev.filter((_, i) => i !== idx));
  const updatePortion = (idx: number, portion: number) => applyToActive((prev) => prev.map((p, i) => (i === idx ? { ...p, portion } : p)));
  const clearActive = () => applyToActive(() => []);

  const addPreset = (ids: string[]) => {
    const items: PlateItem[] = [];
    for (const id of ids) {
      if (FOODS.find((f) => f.id === id) && items.length < MAX_PLATE_ITEMS && !items.some((x) => x.foodId === id)) items.push({ foodId: id, portion: getPortionMeta(id).defaultG });
    }
    applyToActive(() => items);
  };

  const startCompare = () => {
    if (plateB.length === 0) setPlateB(plateA.map((p) => ({ ...p })));
    setEditing('B');
    setCompareMode(true);
  };
  const exitCompare = () => { setCompareMode(false); setEditing('A'); };
  const applyB = () => { setPlateA(plateB.map((p) => ({ ...p }))); setCompareMode(false); setEditing('A'); };

  const handleSavePlate = () => {
    if (plateA.length === 0) return;
    const name = saveName.trim() || `Plato ${new Date().toLocaleDateString()}`;
    const newSaved: SavedPlate = { id: makeId(), name, items: plateA.map((p) => ({ foodId: p.foodId, portion: p.portion })), savedAt: Date.now() };
    const next = [newSaved, ...savedPlates].slice(0, 30);
    setSavedPlates(next); persistSavedPlates(next); setSaveName(''); setSaveOpen(false);
  };
  const handleLoadPlate = (saved: SavedPlate) => { setPlateA(saved.items.map((it) => ({ ...it }))); setCompareMode(false); setEditing('A'); };
  const handleDeletePlate = (id: string) => { const next = savedPlates.filter((p) => p.id !== id); setSavedPlates(next); persistSavedPlates(next); };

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
      if (!FOODS.some((f) => f.id === food.id)) {
        FOODS.push(food);
        try {
          const aiFoods = FOODS.filter((f) => f.id.startsWith('ai-'));
          window.localStorage.setItem('molecudiet_ai_foods_v1', JSON.stringify(aiFoods));
        } catch {}
      }
      if (!FOODS.some((f) => f.id === food.id)) FOODS.push(food); aiCache.current.set(key, food); addToPlate(food);
    } catch (e: any) {
      if (e?.name === 'AbortError') setAiError('La búsqueda tardó demasiado. Intenta de nuevo.');
      else setAiError(e?.message || 'No se pudo buscar con IA');
    } finally { clearTimeout(timer); setAiLoading(false); }
  };

  const plate = activePlate;
  const plateFoods = plate.map((p) => FOODS.find((f) => f.id === p.foodId)).filter((f): f is Food => Boolean(f));
  const plateTypes = plateFoods.map((f) => getMolecular(f.id, f.semaforo).type);
  const plateTags = plateFoods.flatMap((f) => getMolecular(f.id, f.semaforo).tags);
  const balance = plateBalance(plateTypes, plateTags);
  const effectiveSemaforo = plateEffectiveSemaforo(plate);
  const gl = plateGL(plate);
  const isSingle = plate.length === 1;
  const singleFood = isSingle ? plateFoods[0] : null;
  const singleMol = singleFood ? getMolecular(singleFood.id, singleFood.semaforo) : null;

  const score: PlateScore | null = useMemo(() => {
    if (plate.length === 0) return null;
    const items = plate.map((p) => {
      const food = FOODS.find((f) => f.id === p.foodId);
      if (!food) return null;
      const mol = getMolecular(p.foodId, food.semaforo);
      return { id: food.id, type: mol.type, gi: mol.gi, carbs: mol.carbs, portion: p.portion, semaforo: food.semaforo, tags: mol.tags };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));
    const prof = profile ? PROFILES.find((x) => x.id === profile) || null : null;
    return computePlateScore(items, prof);
  }, [plate, profile]);
  const crono = useMemo(() => plate.length === 0 ? null : plateBestTime(plate), [plate]);

  const allSynergies = plateFoods.flatMap((f) => { const m = getMolecular(f.id, f.semaforo); return (m.synergies || []).map((s) => ({ food: f.name, text: s })); });
  const allInhibitors = plateFoods.flatMap((f) => { const m = getMolecular(f.id, f.semaforo); return (m.inhibitors || []).map((s) => ({ food: f.name, text: s })); });
  const allHacks = plateFoods.map((f) => ({ food: f.name, text: getMolecular(f.id, f.semaforo).hack })).filter((x): x is { food: string; text: string } => Boolean(x.text));

  const peakA = estimatePeak(plateA);
  const peakB = estimatePeak(plateB);
  const delta = peakA - peakB;
  const pct = peakA > 0 ? Math.round((Math.abs(delta) / peakA) * 100) : 0;
  const deltaMessage = delta > 0
    ? `El plato B reduce el índice de pico estimado un ${pct}% (de ${peakA} a ${peakB}).`
    : delta < 0
    ? `El plato B aumenta el índice de pico estimado un ${pct}% (de ${peakA} a ${peakB}).`
    : `Ambos platos tienen un índice de pico similar (${peakA}).`;

  const shoppingSources = useMemo(() => {
    const sources: { id: string; label: string; items: PlateItem[] }[] = [];
    if (plateA.length > 0) sources.push({ id: '__current__', label: `Plato actual (${plateA.length} alimentos)`, items: plateA });
    for (const sp of savedPlates) sources.push({ id: sp.id, label: `⭐ ${sp.name} (${sp.items.length})`, items: sp.items });
    return sources;
  }, [plateA, savedPlates]);

  useEffect(() => {
    if (shoppingSources.length === 0) return;
    const valid = shoppingSourcesSelected.filter((id) => shoppingSources.some((s) => s.id === id));
    if (valid.length === 0) {
      setShoppingSourcesSelected([shoppingSources[0].id]);
    } else if (valid.length !== shoppingSourcesSelected.length) {
      setShoppingSourcesSelected(valid);
    }
  }, [shoppingSources, shoppingSourcesSelected]);

    const shoppingList = useMemo(() => {
    const selected = shoppingSources.filter((s) => shoppingSourcesSelected.includes(s.id));
    const activeSources = selected.length > 0 ? selected : (shoppingSources.length > 0 ? [shoppingSources[0]] : []);
    if (activeSources.length === 0) return [];
    const groups = new Map<string, Map<string, { food: Food; portion: number }>>();
    for (const source of activeSources) {
      for (const item of source.items) {
        const food = FOODS.find((f) => f.id === item.foodId);
        if (!food) continue;
        const mol = getMolecular(food.id, food.semaforo);
        const g = shoppingGroup(food.category, mol.type);
        if (!groups.has(g)) groups.set(g, new Map());
        const groupMap = groups.get(g)!;
        const existing = groupMap.get(food.id);
        if (existing) existing.portion += item.portion;
        else groupMap.set(food.id, { food, portion: item.portion });
      }
    }
    const result: { group: string; items: { food: Food; portion: number }[] }[] = [];
    for (const g of SHOPPING_ORDER) {
      const groupMap = groups.get(g);
      if (groupMap) result.push({ group: g, items: Array.from(groupMap.values()) });
    }
    groups.forEach((groupMap, g) => {
      if (!SHOPPING_ORDER.includes(g)) result.push({ group: g, items: Array.from(groupMap.values()) });
    });
    return result;
  }, [shoppingSources, shoppingSourcesSelected]);

  const shoppingText = useMemo(() => {
    const lines: string[] = ['Lista de compras · MolecuDiet', ''];
    for (const g of shoppingList) {
      lines.push(`— ${g.group} —`);
      for (const it of g.items) lines.push(`☐ ${it.food.name} (${it.portion} g)`);
      lines.push('');
    }
    return lines.join('\n');
  }, [shoppingList]);

  const copyShoppingList = async () => {
    try { await navigator.clipboard.writeText(shoppingText); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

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
    setIngredientInput(''); setMenuError(null);
  };
  const removeIngredient = (idx: number) => { setIngredients((prev) => prev.filter((_, i) => i !== idx)); setMenuError(null); };
  const hasIngredient = (name: string) => ingredients.some((x) => normalize(x) === normalize(name));

  const generateMenu = async () => {
    setMenuError(null);
    if (menuMode === 'auto') {
      const prof = profile ? PROFILES.find((x) => x.id === profile) || null : null;
      const compatible = (arr: Meal[]): Meal[] => {
        if (!prof || prof.prioritize.length === 0) return arr;
        const matched = arr.filter((m) => {
          const tags = MEAL_BIO_TAGS[m.name] || [];
          return tags.some((t) => prof.prioritize.includes(t as BioTag));
        });
        return matched.length > 0 ? matched : arr;
      };
      const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
      setMenu({ breakfast: pick(compatible(BREAKFASTS)), lunch: pick(compatible(LUNCHES)), dinner: pick(compatible(DINNERS)) });
      setMenuSource(null); return;
    }
    if (ingredients.length === 0) { setMenuError('Agrega al menos un alimento para generar el menú.'); return; }
    setMenuLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const prof = profile ? PROFILES.find((x) => x.id === profile) || null : null;
      const profilePayload = prof ? { name: prof.name, description: prof.description, prioritize: prof.prioritize, tips: prof.tips, caution: prof.caution } : null;
      const res = await fetch('/api/menu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ foods: ingredients, includeRecipes, profile: profilePayload }), signal: controller.signal });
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
  const findFoodByName = (name: string): Food | null => {
    const key = normalize(name);
    return FOODS.find((f) => normalize(f.name) === key)
      || FOODS.find((f) => normalize(f.name).includes(key))
      || FOODS.find((f) => key.includes(normalize(f.name)))
      || null;
  };

  const handleMenuToShopping = () => {
    if (!menu) return;
    const ingredientSet = new Set<string>();
    [menu.breakfast, menu.lunch, menu.dinner].forEach((m) => {
      (m.ingredients || []).forEach((i) => ingredientSet.add(i));
    });
    if (ingredientSet.size === 0) {
      setMenuError('Este menú no tiene ingredientes identificados.');
      return;
    }
    const items: PlateItem[] = [];
    ingredientSet.forEach((ing) => {
      const food = findFoodByName(ing);
      if (food && !items.some((i) => i.foodId === food.id)) {
        items.push({ foodId: food.id, portion: getPortionMeta(food.id).defaultG });
      }
    });
    if (items.length === 0) {
      setMenuError('No se pudieron identificar los ingredientes del menú en el catálogo.');
      return;
    }
    const newSaved: SavedPlate = {
      id: makeId(),
      name: `Menú del día (${items.length} ingredientes)`,
      items,
      savedAt: Date.now(),
    };
    const next = [newSaved, ...savedPlates].slice(0, 30);
    setSavedPlates(next);
    persistSavedPlates(next);
    setShoppingSourcesSelected([newSaved.id]);
    setTab('compras');
  };

  const currentProfile = profile ? PROFILES.find((x) => x.id === profile) || null : null;

  // Fix #10 (parte 2): alertas dinámicas según perfil metabólico
  const profileWarnings: string[] = [];
  if (currentProfile && plateFoods.length > 0) {
    const ids = new Set(plateFoods.map((f) => f.id));
    const tagSet = new Set(plateTags);
    if (currentProfile.id === 'diabetes2' && tagSet.has('azucar-libre')) {
      profileWarnings.push('Tu perfil de diabetes sugiere evitar azúcares libres. El plato contiene ultraprocesados: considera reemplazarlos o reducir la porción.');
    }
    if (currentProfile.id === 'embarazo') {
      if (ids.has('huevo')) profileWarnings.push('En embarazo, cocina el huevo hasta que clara y yema estén firmes.');
      if (ids.has('cerveza')) profileWarnings.push('En embarazo, evita el alcohol por completo.');
    }
    if (currentProfile.id === 'lactosa') {
      const dairy = ['leche', 'yogur-griego', 'yogur-natural', 'kefir', 'queso', 'queso-fresco'];
      const found = dairy.filter((d) => ids.has(d));
      if (found.length > 0) {
        profileWarnings.push(`El plato contiene ${found.length} lácteo(s). Si tu intolerancia es severa, elige versiones sin lactosa o fermentadas.`);
      }
    }
    if (currentProfile.id === 'vegano') {
      const animal = ['huevo', 'pollo', 'pavo', 'carne-res', 'cerdo', 'cordero', 'salmon', 'atun', 'sardina', 'trucha', 'tilapia', 'pescado-blanco', 'camarones', 'jamon', 'chorizo', 'leche', 'yogur-griego', 'yogur-natural', 'kefir', 'queso', 'queso-fresco', 'mantequilla', 'cerveza'];
      const found = animal.filter((d) => ids.has(d));
      if (found.length > 0) {
        profileWarnings.push(`El plato contiene ${found.length} producto(s) de origen animal. Si sigues dieta vegana, reemplázalos por alternativas vegetales.`);
      }
    }
    if (currentProfile.id === 'hipertension' && plateTypes.includes('ultra')) {
      const ultraCount = plateFoods.filter((f) => getMolecular(f.id, f.semaforo).type === 'ultra').length;
      profileWarnings.push(`El plato contiene ${ultraCount} ultraprocesado(s) con alto sodio. Reduce la porción o reemplaza por opciones frescas.`);
    }
    if (currentProfile.id === 'higado' && (ids.has('refresco') || ids.has('jugo-naranja'))) {
      profileWarnings.push('La fructosa líquida de jugos y refrescos estimula la grasa hepática. Mejor la fruta entera.');
    }
    if (currentProfile.id === 'ayuno' && tagSet.has('azucar-libre')) {
      profileWarnings.push('Los azúcares libres rompen el ayuno. Considera romperlo con proteína o grasa saludable.');
    }
  }

  const handleSuggest = () => {
    const data = {
      sex: bioSex,
      age: Number(bioAge) || 0,
      height: Number(bioHeight) || 0,
      waist: Number(bioWaist) || 0,
    };
    setSuggestion(suggestProfiles(data));
  };

  const optionalTags = ALL_TAGS.filter((t) => !['proteina', 'fibra', 'grasa-saludable'].includes(t));

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-800 antialiased">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 animate-gradient" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-lg shadow-emerald-500/25">
                <span className="text-xl leading-none">🧬</span>
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight tracking-tight text-slate-900 sm:text-xl">MolecuDiet</h1>
                <p className="text-[11px] leading-tight font-medium text-slate-500">Nutrición molecular inteligente</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Prototipo educativo
            </span>
          </div>
          <div className="pb-3">
            <nav className="grid w-full grid-cols-4 gap-1 rounded-2xl border border-slate-200/70 bg-slate-100/80 p-1 sm:inline-grid sm:w-auto">
              <TabBtn active={tab === 'calc'} onClick={() => setTab('calc')} icon={<IconFlask />} label="Calculadora" />
              <TabBtn active={tab === 'menu'} onClick={() => setTab('menu')} icon={<IconPlate />} label="Menú" />
              <TabBtn active={tab === 'compras'} onClick={() => setTab('compras')} icon={<IconCart />} label="Compras" />
              <TabBtn active={tab === 'aprende'} onClick={() => setTab('aprende')} icon={<IconBook />} label="Aprende" />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {tab === 'calc' && (
          <section key="calc" className="animate-fade-in space-y-8">
            <SectionHero eyebrow="Calculadora" title="Constructor de plato molecular">
              <span className="hidden sm:inline">Añade hasta {MAX_PLATE_ITEMS} alimentos y ajusta las porciones. La app calcula carga glucémica, equilibrio molecular, puntuación, crononutrición y curva de glucosa. Con <span className="font-semibold text-slate-800">🔀 Comparar A/B</span> puedes simular qué pasa al añadir o quitar alimentos.</span>
              <span className="sm:hidden">Combina alimentos para aplanar tu glucosa. Usa <span className="font-semibold text-slate-800">🔀 Comparar A/B</span> para simular.</span>
            </SectionHero>

            {/* ═══════════ PERFIL METABÓLICO (COLAPSABLE) ═══════════ */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Perfil metabólico (opcional)</p>
                  <p className="mt-1 text-base font-bold text-slate-900">
                    {currentProfile
                      ? `Subperfil activo: ${currentProfile.emoji} ${currentProfile.name}`
                      : '¿Tienes un perfil metabólico? Clic aquí para más información'}
                  </p>
                </div>
                <span className="text-2xl text-slate-400">{profileOpen ? '▾' : '▸'}</span>
              </button>

              {profileOpen && (
                <div className="mt-4 space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    Los perfiles metabólicos son opcionales. Selecciona el que mejor se ajuste a tu situación para recibir recomendaciones personalizadas. Si no sabes cuál elegir, ingresa tus datos para una sugerencia.
                  </p>

                  {/* Formulario de sugerencia */}
                  <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Sugerir perfil con tus datos</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <select
                        value={bioSex}
                        onChange={(e) => setBioSex(e.target.value as '' | 'F' | 'M')}
                        className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-400"
                      >
                        <option value="">Sexo</option>
                        <option value="F">Femenino</option>
                        <option value="M">Masculino</option>
                      </select>
                      <input
                        type="number"
                        value={bioAge}
                        onChange={(e) => setBioAge(e.target.value)}
                        placeholder="Edad (años)"
                        className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-400"
                      />
                      <input
                        type="number"
                        value={bioHeight}
                        onChange={(e) => setBioHeight(e.target.value)}
                        placeholder="Estatura (cm)"
                        className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-400"
                      />
                      <input
                        type="number"
                        value={bioWaist}
                        onChange={(e) => setBioWaist(e.target.value)}
                        placeholder="Cintura (cm)"
                        className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSuggest}
                      className="mt-2 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Sugerir perfil
                    </button>

                    {suggestion.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-blue-800">Perfiles sugeridos según tus datos:</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {suggestion.map((s) => {
                            const p = PROFILES.find((x) => x.id === s.id);
                            if (!p) return null;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => setProfile(p.id)}
                                className="rounded-full border border-blue-300 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                              >
                                {p.emoji} {p.name}
                              </button>
                            );
                          })}
                        </div>
                        <ul className="mt-2 space-y-1 text-[11px] text-blue-800">
                          {suggestion.map((s) => (
                            <li key={s.id}>• {s.reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Categorías y perfiles */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Perfiles disponibles</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROFILE_CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setProfileCat(c.id)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            profileCat === c.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                          }`}
                        >
                          <span className="mr-1">{c.emoji}</span>
                          {c.label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {PROFILES.filter((p) => p.category === profileCat).map((p) => {
                        const active = profile === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setProfile(active ? null : p.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40'
                            }`}
                          >
                            <span>{p.emoji}</span>
                            <span>{p.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subperfil activo */}
                  {currentProfile && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Subperfil seleccionado</p>
                          <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                            {currentProfile.emoji} {currentProfile.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">{currentProfile.description}</p>
                        </div>
                        <button type="button" onClick={() => setProfile(null)} className="shrink-0 text-xs font-medium text-emerald-700 underline">
                          Quitar
                        </button>
                      </div>
                      <div className="mt-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Prioriza</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {currentProfile.prioritize.map((t) => (
                            <span key={t} className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                              {TAG_LABELS[t]}
                            </span>
                          ))}
                        </div>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                        {currentProfile.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                      {currentProfile.caution && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-2.5">
                          <p className="text-[11px] leading-relaxed text-amber-800">⚠️ {currentProfile.caution}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ═══════════ BUSCADOR + CATEGORÍAS NUTRICIONALES ═══════════ */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Añadir alimento {compareMode && (<span className="text-indigo-600">al plato {editing}</span>)}
              </label>
              <div className="relative mt-2 max-w-xl" ref={searchWrapRef}>
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><IconSearch /></span>
                <input
                  type="text"
                  aria-label="Buscar alimento"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); setAiError(null); }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim()) {
                      e.preventDefault();
                      if (filtered.length > 0) addToPlate(filtered[0]);
                      else searchWithAI(query);
                    }
                  }}
                  placeholder={tagFilter ? `Filtrando por ${TAG_LABELS[tagFilter]}...` : 'Ej. Arroz blanco, pollo, aguacate...'}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400"
                />
                {listVisible && (
                  <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
                    {suggestionsList.length > 0 ? suggestionsList.map((food) => (
                      <li key={food.id}>
                        <button
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => addToPlate(food)}
                          disabled={plate.length >= MAX_PLATE_ITEMS}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          <span className="text-xl">{food.emoji}</span>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{food.name}</p>
                            <p className="text-xs text-slate-500">{food.category}</p>
                          </div>
                          <span className={`ml-auto h-2.5 w-2.5 rounded-full ${semaforoStyles[food.semaforo].dot}`} />
                        </button>
                      </li>
                    )) : (
                      <li className="px-4 py-3 text-sm text-slate-500">
                        {tagFilter ? `No hay alimentos locales con ${TAG_LABELS[tagFilter]}.` : 'No está en la lista local. Búscalo con IA 👇'}
                      </li>
                    )}
                    {query.trim() && !tagFilter && (
                      <li className="border-t border-slate-100">
                        <button
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => searchWithAI(query)}
                          disabled={aiLoading || plate.length >= MAX_PLATE_ITEMS}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-emerald-50 disabled:opacity-60"
                        >
                          <span className="text-emerald-600"><IconRobot /></span>
                          <div>
                            <p className="text-sm font-medium text-emerald-700">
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

              {/* CATEGORÍAS NUTRICIONALES PRINCIPALES */}
              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Categorías nutricionales</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MAIN_CATEGORIES.map((cat) => {
                    const active = mainCat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          const next = active ? null : cat.id;
                          setMainCat(next);
                          setTagFilter(null);
                          setQuery('');
                          setShowSuggestions(false);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40'
                        }`}
                      >
                        <span className="mr-1">{cat.emoji}</span>
                        {cat.name}
                      </button>
                    );
                  })}
                </div>

                {mainCat && (() => {
                  const cat = MAIN_CATEGORIES.find((c) => c.id === mainCat)!;
                  const list = getMainCategoryFoods(mainCat);
                  return (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
                      <p className="text-xs font-bold text-slate-800">{cat.emoji} {cat.name}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        <span className="font-semibold">Definición:</span> {cat.definition}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        <span className="font-semibold">Importancia:</span> {cat.importance}
                      </p>
                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {cat.sortLabel} · porción 100 g
                      </p>
                      <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
                        {list.slice(0, 30).map(({ food, amount }) => {
                          const already = plate.some((p) => p.foodId === food.id);
                          const disabled = already || plate.length >= MAX_PLATE_ITEMS;
                          return (
                            <li key={food.id}>
                              <button
                                type="button"
                                onClick={() => addToPlate(food)}
                                disabled={disabled}
                                className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <span className="text-base">{food.emoji}</span>
                                <span className="flex-1 font-medium text-slate-800">{food.name}</span>
                                <span className="text-[10px] text-slate-500">{amount}</span>
                                <span className="text-emerald-600">{already ? '✓' : '+'}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })()}

                {/* OTROS NUTRIENTES (OPCIONAL) */}
                <div className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Otros nutrientes (opcional)</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {optionalTags.map((tag) => {
                      const active = tagFilter === tag;
                      return (
                        <button
                          key={tag}
                          onClick={() => {
                            const next = active ? null : tag;
                            setTagFilter(next);
                            setMainCat(null);
                            setShowSuggestions(false);
                            if (next) setQuery('');
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            active
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40'
                          }`}
                        >
                          {TAG_LABELS[tag]}
                        </button>
                      );
                    })}
                  </div>
                  {tagFilter && !mainCat && (
                    <>
                      <button
                        onClick={() => { setTagFilter(null); setShowSuggestions(false); }}
                        className="mt-2 text-xs font-medium text-emerald-700 underline"
                      >
                        Quitar filtro de nutriente
                      </button>
                      {!query.trim() && (
                        <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Alimentos con {TAG_LABELS[tagFilter]} ({filtered.length})
                          </p>
                          {filtered.length === 0 ? (
                            <p className="mt-2 text-xs text-slate-500">No hay alimentos locales con ese nutriente.</p>
                          ) : (
                            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                              {filtered.map((food) => {
                                const already = plate.some((p) => p.foodId === food.id);
                                const disabled = already || plate.length >= MAX_PLATE_ITEMS;
                                return (
                                  <li key={food.id}>
                                    <button
                                      onClick={() => addToPlate(food)}
                                      disabled={disabled}
                                      className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
                                    >
                                      <span className="text-base">{food.emoji}</span>
                                      <span className="flex-1 font-medium text-slate-800">{food.name}</span>
                                      <span className={`h-2 w-2 rounded-full ${semaforoStyles[food.semaforo].dot}`} />
                                      <span className="text-emerald-600">{already ? '✓' : '+'}</span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ═══════════ PLATO MOLECULAR ═══════════ */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {compareMode ? `Plato ${editing} · ${editing === 'A' ? 'Original' : 'Alternativa'}` : 'Plato molecular'}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900" aria-live="polite">{plate.length} / {MAX_PLATE_ITEMS} alimentos</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {compareMode ? (
                    <>
                      <div className="inline-flex rounded-xl border border-slate-200/70 bg-slate-100 p-1">
                        <button onClick={() => setEditing('A')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${editing === 'A' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>A · Original</button>
                        <button onClick={() => setEditing('B')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${editing === 'B' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>B · Alternativa</button>
                      </div>
                      {plate.length > 0 && (<button onClick={clearActive} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Vaciar {editing}</button>)}
                      {plateB.length > 0 && (<button onClick={applyB} className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">Aplicar B</button>)}
                      <button onClick={exitCompare} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Salir</button>
                    </>
                  ) : (
                    <>
                      {plate.length > 0 && (<button onClick={clearActive} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Vaciar</button>)}
                      {plate.length > 0 && !saveOpen && (<button onClick={() => setSaveOpen(true)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">💾 Guardar</button>)}
                      <button onClick={startCompare} className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">🔀 Comparar A/B</button>
                    </>
                  )}
                </div>
              </div>

              {saveOpen && plate.length > 0 && !compareMode && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSavePlate(); }}
                    placeholder="Nombre del plato (ej. Cena ligera)"
                    className="min-w-[200px] flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-400"
                    autoFocus
                  />
                  <button onClick={handleSavePlate} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Guardar</button>
                  <button onClick={() => { setSaveOpen(false); setSaveName(''); }} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancelar</button>
                </div>
              )}

              {plate.length === 0 ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
                    <div className="text-4xl">🥗</div>
                    <p className="mt-2 text-sm text-slate-500">
                      {compareMode ? `Añade alimentos al plato ${editing} desde el buscador.` : 'Añade alimentos desde el buscador para construir tu plato molecular.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Prueba un plato de ejemplo</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PLATE_PRESETS.map((p) => (
                        <button
                          key={p.name}
                          onClick={() => addPreset(p.ids)}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                        >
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
                        <div key={item.foodId} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3 transition hover:border-slate-300">
                                                  <div className="flex items-center gap-2">
                            <span className="text-lg">{food.emoji}</span>
                            <span className="text-sm font-semibold text-slate-800">{food.name}</span>
                            <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                            <span className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${st.bg} ${st.text} ${st.border}`}>
                              {food.semaforo.toUpperCase()}
                            </span>
                            {(() => {
                              const ws = getWeightState(food.id);
                              if (!ws) return null;
                              return (
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-600">
                                  {ws === 'raw' ? 'en seco' : 'cocido'}
                                </span>
                              );
                            })()}
                            <button
                              onClick={() => removeFromPlate(idx)}
                              aria-label={`Quitar ${food.name}`}
                              className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition hover:bg-slate-300"
                            >
                              ×
                            </button>
                          </div>
                          <div className="mt-2 flex items-center gap-3">
                            <input
                              type="range"
                              min={getPortionMeta(food.id).min}
                              max={getPortionMeta(food.id).max}
                              step={getPortionMeta(food.id).step}
                              value={item.portion}
                              onChange={(e) => updatePortion(idx, Number(e.target.value))}
                              aria-label={`Porción de ${food.name} en gramos`}
                              aria-valuetext={`${item.portion} gramos`}
                              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500"
                            />
                            <span className="w-20 text-right text-xs font-medium tabular-nums text-slate-600">
                              {item.portion} g
                              {(() => {
                                const m = getPortionMeta(food.id);
                                if (m.unit === 'g' || m.unit === 'porción') return null;
                                const n = Math.round((item.portion / m.defaultG) * 10) / 10;
                                return <span className="block text-[10px] leading-tight text-slate-400">≈ {n} {m.unit}</span>;
                              })()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <div className={`rounded-2xl border p-3 ${balance.balanced ? 'border-emerald-200 bg-emerald-50' : balance.bufferCount >= 1 ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Equilibrio molecular</p>
                      <p className={`mt-1 text-sm font-bold ${balance.balanced ? 'text-emerald-700' : balance.bufferCount >= 1 ? 'text-amber-700' : 'text-red-700'}`}>
                        {balance.balanced
  ? '✅ Equilibrado'
  : balance.bufferCount >= 1
    ? '⚠️ Parcial'
    : balance.hasCarb
      ? '🚨 Solo carbohidratos'
      : '💧 Sin impacto glucémico'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasProtein ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Proteína</span>
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasFat ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Grasa saludable</span>
                        <span className={`rounded-full px-2 py-0.5 font-medium ${balance.hasFiber ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>Fibra</span>
                      </div>
                    </div>

                    <div className={`rounded-2xl border p-3 ${gl.level === 'low' ? 'border-emerald-200 bg-emerald-50' : gl.level === 'medium' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`} aria-live="polite" aria-label={`Carga glucémica total: ${gl.total}, categoría ${gl.label}`}>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Carga glucémica total</p>
                      <p className={`mt-1 text-2xl font-extrabold tabular-nums ${gl.level === 'low' ? 'text-emerald-700' : gl.level === 'medium' ? 'text-amber-700' : 'text-red-700'}`}>{gl.total}</p>
                      <p className="mt-1 text-[11px] text-slate-600">Categoría: <span className="font-semibold">{gl.label}</span> · CG = Σ(IG × carbohidratos / 100).</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {savedPlates.length > 0 && !compareMode && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Mis platos guardados ({savedPlates.length})</p>
                <ul className="mt-3 space-y-2">
                  {savedPlates.map((sp) => (
                    <li key={sp.id} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-2.5">
                      <span className="text-lg">⭐</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">{sp.name}</p>
                        <p className="text-[11px] text-slate-500">{sp.items.length} alimentos · {new Date(sp.savedAt).toLocaleDateString()}</p>
                      </div>
                      <button onClick={() => handleLoadPlate(sp)} className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">Cargar</button>
                      <button onClick={() => handleDeletePlate(sp.id)} aria-label={`Eliminar ${sp.name}`} className="shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-50">×</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiError && (
              <div className="flex max-w-2xl flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
                <span className="flex-1">{aiError}</span>
                <button onClick={() => searchWithAI(query)} disabled={aiLoading} className="self-start rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:self-auto">Reintentar</button>
              </div>
            )}

            {aiLoading && (
              <div className="flex max-w-2xl items-center gap-3 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                <p className="text-sm text-slate-600">Analizando con IA molecular... (máx. ~15 seg)</p>
              </div>
            )}

            {compareMode && (
              <div className="animate-slide-up space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Comparación A vs B</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Plato A · Original</p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">Pico {peakA}</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {plateA.length === 0 ? (<li className="text-slate-400">Vacío</li>) : plateA.map((it) => {
                        const f = FOODS.find((x) => x.id === it.foodId);
                        if (!f) return null;
                        return (
                          <li key={it.foodId} className="flex items-center gap-2">
                            <span>{f.emoji}</span><span className="font-medium text-slate-800">{f.name}</span><span className="text-slate-400">· {it.portion} g</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Plato B · Alternativa</p>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">Pico {peakB}</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {plateB.length === 0 ? (<li className="text-slate-400">Vacío</li>) : plateB.map((it) => {
                        const f = FOODS.find((x) => x.id === it.foodId);
                        if (!f) return null;
                        return (
                          <li key={it.foodId} className="flex items-center gap-2">
                            <span>{f.emoji}</span><span className="font-medium text-slate-800">{f.name}</span><span className="text-slate-400">· {it.portion} g</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Curvas superpuestas</p>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto comparado A vs B</h4>
                    <p className={`mt-3 text-xs leading-relaxed ${delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-red-700' : 'text-slate-600'}`}>
                      {deltaMessage}
                    </p>
                    <div className="mt-4"><GlucoseCompareChart peakA={peakA} peakB={peakB} /></div>
                    <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                      El índice de pico (0–100) es una estimación educativa basada en la carga glucémica del plato y en los amortiguadores presentes. No representa valores clínicos.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!compareMode && plate.length > 0 && (
              <div className="animate-slide-up space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Análisis del plato</h3>

                {profileWarnings.length > 0 && (
                  <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      ⚠️ Alertas para tu perfil{currentProfile ? ` (${currentProfile.name})` : ''}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
                      {profileWarnings.map((w, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {isSingle && singleFood && singleMol ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{singleFood.emoji}</span>
                          <div>
                            <h4 className="font-bold text-slate-900">{singleFood.name}</h4>
                            <p className="text-xs text-slate-500">{singleFood.category}</p>
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[singleFood.semaforo].bg} ${semaforoStyles[singleFood.semaforo].text} ${semaforoStyles[singleFood.semaforo].border}`}>
                          {singleFood.semaforo.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-600">{singleFood.explanation}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">IG ≈ {singleMol.gi}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{singleMol.carbs} g carbohidratos / 100 g</span>
                      </div>
                      {singleMol.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {singleMol.tags.map((t) => (
                            <span key={t} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              {TAG_LABELS[t]}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Acompañante molecular ideal</p>
                      <h4 className="mt-1 font-bold text-slate-900">{singleFood.companion}</h4>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {singleFood.companionExamples.map((ex) => (
                          <span key={ex} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">{ex}</span>
                        ))}
                      </div>
                      <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 p-3">
                        <p className="text-[11px] font-bold text-blue-700">Tip molecular</p>
                        <p className="mt-1 text-xs leading-relaxed text-blue-800">{singleFood.molecularTip}</p>
                      </div>
                    </div>

                    {(() => {
                      const best = getBestTime(singleMol.type, singleMol.gi, singleFood.semaforo);
                      return (
                        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm md:col-span-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">🕐 Crononutrición molecular</p>
                          <p className="mt-1 text-sm font-bold text-amber-900">Mejor momento: {best.label}</p>
                          <p className="mt-2 text-xs leading-relaxed text-amber-800">{best.message}</p>
                          <div className="mt-3 flex items-center gap-2">
                            {(['morning', 'midday', 'evening'] as const).map((t) => {
                              const labels: Record<string, string> = { morning: 'Mañana', midday: 'Mediodía', evening: 'Noche' };
                              const active = best.time === t;
                              return (
                                <div key={t} className="flex flex-1 flex-col items-center gap-1">
                                  <div className={`h-2 w-full rounded-full ${active ? 'bg-amber-500' : 'bg-amber-200'}`} />
                                  <span className={`text-[10px] font-medium ${active ? 'text-amber-800' : 'text-amber-600'}`}>{labels[t]}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {singleMol.hack && (
                      <div className="rounded-3xl border border-purple-200 bg-purple-50/60 p-5 shadow-sm">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">🔬 Hack molecular de preparación</p>
                        <p className="mt-2 text-sm leading-relaxed text-purple-900">{singleMol.hack}</p>
                      </div>
                    )}

                    {(singleMol.synergies?.length || singleMol.inhibitors?.length) && (
                      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Matriz molecular</p>
                        {singleMol.synergies && singleMol.synergies.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-bold text-emerald-700">🔗 Potencia la absorción</p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600">
                              {singleMol.synergies.map((s, i) => (<li key={i}>• {s}</li>))}
                            </ul>
                          </div>
                        )}
                        {singleMol.inhibitors && singleMol.inhibitors.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-bold text-red-700">⚠️ Evita combinarlo con</p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600">
                              {singleMol.inhibitors.map((s, i) => (<li key={i}>• {s}</li>))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Curva de glucosa estimada</p>
                          <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto de {singleFood.name}</h4>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[singleFood.semaforo].bg} ${semaforoStyles[singleFood.semaforo].text} ${semaforoStyles[singleFood.semaforo].border}`}>
                          {singleFood.semaforo.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-3 max-w-3xl text-xs leading-relaxed text-slate-600">{getSingleFoodExplanation(singleFood)}</p>
                      <div className="mt-4"><GlucoseChart peak={estimatePeak(plate)} semaforo={singleFood.semaforo} /></div>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    <details className="group rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
                      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-slate-700 select-none">
                        <span>🧾 Ver componentes del plato ({plateFoods.length})</span>
                        <span className="text-slate-400 transition group-open:rotate-180">▾</span>
                      </summary>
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
                    </details>

                    {score && (
                      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm" role="status" aria-live="polite" aria-label={`Puntuación molecular del plato: ${score.total} de 100, ${score.label}`}>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Puntuación molecular del plato</p>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-5xl font-extrabold tabular-nums text-slate-900">{score.total}</span>
                          <span className="text-sm text-slate-500">/ 100</span>
                          <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${score.total >= 80 ? 'bg-emerald-100 text-emerald-700' : score.total >= 60 ? 'bg-amber-100 text-amber-700' : score.total >= 40 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                            {score.label}
                          </span>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full transition-all duration-700 ${score.total >= 80 ? 'bg-emerald-500' : score.total >= 60 ? 'bg-amber-500' : score.total >= 40 ? 'bg-orange-500' : 'bg-red-500'}`}
                            style={{ width: `${score.total}%` }}
                          />
                        </div>
                        {score.breakdown.length > 0 && (() => {
                          const lowest = score.breakdown.reduce((min, b) => (b.score / b.max < min.score / min.max ? b : min));
                          return (
                            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                              <p className="text-[11px] font-bold text-emerald-700">💡 Mejora concreta</p>
                              <p className="mt-1 text-xs text-emerald-800">{lowest.hint}</p>
                            </div>
                          );
                        })()}
                        <ul className="mt-4 space-y-2">
                          {score.breakdown.map((b) => (
                            <li key={b.label} className="text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-slate-700">{b.label}</span>
                                <span className="tabular-nums text-slate-500">{b.score}/{b.max}</span>
                              </div>
                              <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`h-full transition-all duration-700 ${b.score >= b.max * 0.8 ? 'bg-emerald-500' : b.score >= b.max * 0.4 ? 'bg-amber-500' : 'bg-red-400'}`}
                                  style={{ width: `${(b.score / b.max) * 100}%` }}
                                />
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-500">{b.hint}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {crono && (() => {
                      const c = crono.info;
                      return (
                        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm md:col-span-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">🕐 Crononutrición molecular</p>
                          <p className="mt-1 text-sm font-bold text-amber-900">
                            Mejor momento: {c.label}
                            {crono.governing && <span className="font-normal text-amber-800"> (por {crono.governing})</span>}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-amber-800">{c.message}</p>
                          <div className="mt-3 flex items-center gap-2">
                            {(['morning', 'midday', 'evening'] as const).map((t) => {
                              const labels: Record<string, string> = { morning: 'Mañana', midday: 'Mediodía', evening: 'Noche' };
                              const active = c.time === t;
                              return (
                                <div key={t} className="flex flex-1 flex-col items-center gap-1">
                                  <div className={`h-2 w-full rounded-full ${active ? 'bg-amber-500' : 'bg-amber-200'}`} />
                                  <span className={`text-[10px] font-medium ${active ? 'text-amber-800' : 'text-amber-600'}`}>{labels[t]}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    <details className="group rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm md:col-span-2">
                      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-slate-700 select-none">
                        <span>📈 Ver curva de glucosa del plato</span>
                        <span className="text-slate-400 transition group-open:rotate-180">▾</span>
                      </summary>
                      <div className="mt-3">
                        <p className="mt-1 text-sm font-semibold text-slate-900">Impacto del plato combinado</p>
                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                          {getPlateExplanation(plateFoods.map((f) => ({ food: f, type: getMolecular(f.id, f.semaforo).type })), balance, effectiveSemaforo)}
                        </p>
                        <div className="mt-4"><GlucoseChart peak={estimatePeak(plate)} semaforo={effectiveSemaforo} /></div>
                      </div>
                    </details>

                    {(allSynergies.length > 0 || allHacks.length > 0 || allInhibitors.length > 0) && (
                      <div className="rounded-3xl border border-purple-200 bg-purple-50/60 p-6 shadow-sm md:col-span-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">Secretos moleculares del plato</p>
                        {allHacks.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-bold text-purple-900">🔬 Hacks de preparación</p>
                            <ul className="mt-1 space-y-1.5 text-xs text-purple-900">
                              {allHacks.map((h, i) => (<li key={i}><span className="font-medium">{h.food}:</span> {h.text}</li>))}
                            </ul>
                          </div>
                        )}
                        {allSynergies.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-bold text-emerald-700">🔗 Sinergias detectadas</p>
                            <ul className="mt-1 space-y-1.5 text-xs text-slate-700">
                              {allSynergies.map((s, i) => (<li key={i}><span className="font-medium">{s.food}:</span> potenciar con {s.text}</li>))}
                            </ul>
                          </div>
                        )}
                        {allInhibitors.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-bold text-red-700">⚠️ Evita combinar</p>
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
          <section key="menu" className="animate-fade-in space-y-8">
            <SectionHero eyebrow="Menú diario" title="Tu día molecular" accent="blue">
              Un ejemplo de desayuno, almuerzo y cena construido con el principio: proteína + grasa + carbohidrato inteligente.
            </SectionHero>

            <div className="flex flex-wrap gap-2">
              {['Proteína', 'Grasa saludable', 'Carbohidrato inteligente', 'Fibra'].map((c) => (
                <span key={c} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">{c}</span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex w-full rounded-2xl border border-slate-200/70 bg-slate-100 p-1 sm:w-auto">
                <button
                  onClick={() => { setMenuMode('auto'); setMenuError(null); }}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'auto' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  🎲 100% automático
                </button>
                <button
                  onClick={() => { setMenuMode('custom'); setMenuError(null); }}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'custom' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  🥕 Con mis alimentos
                </button>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm transition hover:border-emerald-300">
                <input type="checkbox" checked={includeRecipes} onChange={(e) => setIncludeRecipes(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                👩‍🍳 Incluir receta de preparación
              </label>
            </div>

            {menuMode === 'custom' && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Tus alimentos</label>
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
                  <input
                    type="text"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addIngredient(ingredientInput); } }}
                    placeholder="Ej. pollo, arroz, aguacate..."
                    className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 px-3 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400"
                  />
                  <button onClick={() => addIngredient(ingredientInput)} disabled={!ingredientInput.trim()} className="shrink-0 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40">Añadir</button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Pulsa Enter o coma para añadir. Puedes agregar hasta 12 alimentos.</p>
                <div className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sugerencias rápidas</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK_FOODS.map((q) => {
                      const added = hasIngredient(q);
                      return (
                        <button
                          key={q}
                          onClick={() => addIngredient(q)}
                          disabled={added}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${added ? 'cursor-default border-slate-200 bg-slate-100 text-slate-400' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'}`}
                        >
                          {added ? `✓ ${q}` : `+ ${q}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div>
              <button
                onClick={generateMenu}
                disabled={menuLoading}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:shadow-xl hover:shadow-emerald-500/30 active:scale-[0.98] disabled:opacity-60"
              >
                {menuLoading ? (
                  <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" /> Generando...</>
                ) : (
                  <><IconSparkles /> {menuMode === 'auto' ? (menu ? 'Generar otro menú' : 'Generar menú molecular') : 'Generar menú con mis alimentos'}</>
                )}
              </button>
            </div>

            {menuError && (
              <div className="flex max-w-2xl flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
                <span className="flex-1">{menuError}</span>
                <button onClick={generateMenu} disabled={menuLoading} className="self-start rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:self-auto">Reintentar</button>
              </div>
            )}

            {menu ? (
              <div className="animate-slide-up space-y-4">
                {menuSource && menuSource.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold uppercase tracking-wider text-slate-400">Generado con:</span>
                    {menuSource.map((f) => (
                      <span key={f} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-emerald-700">{f}</span>
                    ))}
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-3">
                  <MealCard label="Desayuno" labelColor="text-emerald-600" data={menu.breakfast} showRecipe={includeRecipes} />
                  <MealCard label="Almuerzo" labelColor="text-blue-600" data={menu.lunch} showRecipe={includeRecipes} />
                  <MealCard label="Cena" labelColor="text-indigo-600" data={menu.dinner} showRecipe={includeRecipes} />
                </div>
                {[menu.breakfast, menu.lunch, menu.dinner].some((m) => m.ingredients && m.ingredients.length > 0) && (
                  <div className="flex justify-center pt-2">
                    <button
                      onClick={handleMenuToShopping}
                      className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      🛒 Preparar lista de compras con este menú
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
                <div className="text-4xl">🍽️</div>
                <p className="mt-2 text-sm text-slate-500">
                  {menuMode === 'auto' ? 'Pulsa el botón para generar una propuesta diaria.' : 'Agrega tus alimentos arriba y pulsa el botón para generar un menú molecular.'}
                </p>
              </div>
            )}
          </section>
        )}

        {tab === 'compras' && (
          <section key="compras" className="animate-fade-in space-y-8">
            <SectionHero eyebrow="Compras" title="Lista de compras molecular">
              Elige una fuente (tu plato actual o un plato guardado) y obtén una lista agrupada por secciones del supermercado.
            </SectionHero>

            {shoppingSources.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
                <div className="text-4xl">🛒</div>
                <p className="mt-2 text-sm text-slate-500">
                  Aún no hay fuentes disponibles. Ve a la pestaña <span className="font-medium text-slate-700">Calculadora</span>, arma un plato y guárdalo con 💾 Guardar.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Fuentes ({shoppingSourcesSelected.length} seleccionada{shoppingSourcesSelected.length === 1 ? '' : 's'})
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {shoppingSources.map((s) => {
                      const checked = shoppingSourcesSelected.includes(s.id);
                      return (
                        <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm transition hover:border-emerald-300">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setShoppingSourcesSelected((prev) => prev.includes(s.id) ? prev : [...prev, s.id]);
                              } else {
                                setShoppingSourcesSelected((prev) => prev.filter((id) => id !== s.id));
                              }
                            }}
                            className="h-4 w-4 accent-emerald-600"
                          />
                          <span className="font-medium text-slate-700">{s.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Marca una o varias fuentes. Las porciones del mismo alimento se suman en la lista.
                  </p>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Lista de compras</p>
                      <h3 className="mt-0.5 text-base font-bold text-slate-900">
                        {shoppingList.reduce((s, g) => s + g.items.length, 0)} productos · {shoppingList.length} secciones
                      </h3>
                    </div>
                    <button
                      onClick={copyShoppingList}
                      disabled={shoppingList.length === 0}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      {copied ? '✓ Copiado' : '📋 Copiar'}
                    </button>
                  </div>

                  <div className="mt-5 space-y-5">
                    {shoppingList.map((g) => (
                      <div key={g.group}>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">{g.group}</h4>
                        <ul className="mt-2 space-y-1.5">
                          {g.items.map((it) => (
                            <li key={it.food.id} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2 text-sm">
                              <span className="text-lg">{it.food.emoji}</span>
                              <span className="flex-1 font-medium text-slate-800">{it.food.name}</span>
                              <span className={`h-2 w-2 rounded-full ${semaforoStyles[it.food.semaforo].dot}`} />
                              <span className="w-14 text-right text-xs tabular-nums text-slate-500">{it.portion} g</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {tab === 'aprende' && (
          <section key="aprende" className="animate-fade-in space-y-8">
            <SectionHero eyebrow="Aprende" title="Micro-lecciones moleculares" accent="purple">
              Doce conceptos clave para entender por qué combinamos alimentos. Pulsa cada tarjeta para ver la explicación y la idea clave.
            </SectionHero>

            <div className="flex flex-wrap gap-1.5">
              {(['todas', ...LESSON_CATEGORIES] as const).map((c) => {
                const active = lessonCat === c;
                return (
                  <button
                    key={c}
                    onClick={() => setLessonCat(c)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${active ? 'border-purple-400 bg-purple-50 text-purple-700 ring-2 ring-purple-200' : 'border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:bg-purple-50/40'}`}
                  >
                    {c === 'todas' ? 'Todas' : c}
                  </button>
                );
              })}
            </div>

                     <div className="grid gap-3 md:grid-cols-2">
              {LESSONS.filter((l) => lessonCat === 'todas' || l.category === lessonCat).map((lesson) => (
                <details key={lesson.id} className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <summary className="flex cursor-pointer list-none items-start gap-3 select-none">
                    <span className="text-2xl">{lesson.emoji}</span>
                    <div className="flex-1">
                      <span className="rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700">{lesson.category}</span>
                      <h4 className="mt-1 font-semibold leading-snug text-slate-900">{lesson.question}</h4>
                    </div>
                    <span className="mt-1 text-slate-400 transition group-open:rotate-180">▾</span>
                  </summary>
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <p className="text-sm leading-relaxed text-slate-600">{lesson.answer}</p>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Idea clave</p>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-800">{lesson.takeaway}</p>
                    </div>
                  </div>
                </details>
              ))}
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-slate-800 select-none">
                  <span>📚 Fuentes y referencias ({SOURCES.length})</span>
                  <span className="text-slate-400 transition group-open:rotate-180">▾</span>
                </summary>
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">⚠️ Aviso de revisión</p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-800">
                      Las fuentes son papers reales y verificables, pero las <span className="font-semibold">cifras concretas</span> de la app (&quot;baja 30-40 %&quot;, &quot;hasta 25 %&quot;, &quot;2-3 veces&quot;) deben ser verificadas contra el paper citado. El contenido está pendiente de revisión por un nutricionista colegiado antes de usarse como referencia clínica.
                    </p>
                  </div>
                  <ul className="space-y-3">
                    {SOURCES.map((s) => (
                      <li key={s.id} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-3">
                        <p className="text-xs font-semibold text-slate-800">{s.authors} ({s.year})</p>
                        <p className="mt-0.5 text-xs italic text-slate-700">{s.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{s.journal}</p>
                        <p className="mt-2 text-[11px] text-slate-600"><span className="font-semibold text-slate-700">Respalda:</span> {s.supports}</p>
                        <a
                          href={sourceUrl(s)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-block text-[11px] font-semibold text-emerald-700 underline hover:text-emerald-800"
                        >
                          Buscar en PubMed →
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </div>
          </section>
        )}

        <section className="mt-16 border-t border-slate-200/70 pt-10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-md shadow-amber-500/25">
              <IconTraffic className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">Referencia permanente</p>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Semáforo molecular</h2>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Clasificación visual de combinaciones según su impacto en la glucosa y la insulina. Consúltala siempre que quieras.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SEMAFORO_DATA.map((s) => {
              const st = semaforoStyles[s.key];
              return (
                <div key={s.key} className={`hover-lift rounded-3xl border p-5 ${st.border} ${st.bg}`}>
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
            Nota: la clasificación es orientativa y educativa. No sustituye consejo médico.
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-slate-200/70 bg-white/60 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-blue-600">
              <span className="text-xs">🧬</span>
            </div>
            <span className="text-sm font-bold text-slate-700">MolecuDiet</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Prototipo educativo · No sustituye consejo médico ·{' '}
            <a href="/privacidad" className="underline hover:text-slate-700">Privacidad</a>
          </p>
        </div>
            </footer>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <MolecuDiet />
    </Suspense>
  );
}

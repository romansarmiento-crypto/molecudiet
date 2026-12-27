'use client';
import { useState, useMemo, useRef, type ReactNode } from 'react';
import { FOODS, SEMAFORO_DATA, BREAKFASTS, LUNCHES, DINNERS, type Food, type Semaforo, type Meal } from './foods';

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const semaforoStyles: Record<string, { bg: string; border: string; badge: string; text: string; dot: string }> = {
  verde:    { bg:'bg-emerald-50', border:'border-emerald-200', badge:'bg-emerald-500', text:'text-emerald-700', dot:'bg-emerald-500' },
  amarillo: { bg:'bg-amber-50',   border:'border-amber-200',   badge:'bg-amber-500',   text:'text-amber-700',   dot:'bg-amber-500'   },
  rojo:     { bg:'bg-red-50',     border:'border-red-200',     badge:'bg-red-500',     text:'text-red-700',     dot:'bg-red-500'     },
};

const QUICK_FOODS = ['Pollo','Huevo','Arroz','Aguacate','Salmón','Lentejas','Brócoli','Avena','Espinaca','Atún','Frijoles','Quinoa'];

function IconSearch({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  );
}
function IconFlask({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 3h6" /><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />
    </svg>
  );
}
function IconPlate({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" />
    </svg>
  );
}
function IconTraffic({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="7" y="2" width="10" height="20" rx="3" />
      <circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconSparkles({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
  );
}
function IconRobot({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4" />
      <circle cx="9" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <path d="M9 17h6" />
    </svg>
  );
}

function GlucoseChart({ semaforo }: { semaforo: Semaforo }) {
  const peakY = semaforo === 'rojo' ? 24 : semaforo === 'amarillo' ? 50 : 72;
  const spikeColor = semaforo === 'rojo' ? '#ef4444' : '#f59e0b';
  const spikePath = `M0,100 C28,100 36,${peakY} 76,${peakY} C116,${peakY} 126,100 176,100 L320,100`;
  const flatPath = 'M0,100 C40,100 56,88 96,87 C136,86 158,92 204,94 C246,96 284,96 320,96';
  return (
    <div>
      <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="Curva de glucosa">
        <line x1="0" y1="100" x2="320" y2="100" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
        <path d={spikePath} fill="none" stroke={spikeColor} strokeWidth="2.5" strokeLinecap="round" />
        <path d={flatPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="76" cy={peakY} r="4" fill={spikeColor} />
        <circle cx="96" cy="87" r="4" fill="#10b981" />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: spikeColor }} /> Sin acompañante</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Con acompañante molecular</span>
      </div>
    </div>
  );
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
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
function getChartExplanation(food: Food): string {
  const base = food.explanation.trim();
  const tip = food.molecularTip.trim();
  if (food.semaforo === 'verde') {
    return `${food.name} — semáforo verde. ${base} Esto explica por qué su curva en la gráfica es casi plana: la glucosa sube poco después de comer y se mantiene estable. ${tip}`;
  }
  if (food.semaforo === 'amarillo') {
    return `${food.name} — semáforo amarillo. ${base} En la gráfica, la curva de color muestra ese pico moderado; al combinarlo con proteína, grasa saludable o fibra (curva verde), el pico se aplana. ${tip}`;
  }
  return `${food.name} — semáforo rojo. ${base} En la gráfica, la curva roja muestra ese pico pronunciado; al acompañarlo con proteína, grasa y fibra (curva verde), el pico se reduce. ${tip}`;
}
export default function MolecuDiet() {
  const [tab, setTab] = useState<'calc' | 'menu'>('calc');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Food | null>(null);
  const [menu, setMenu] = useState<{ breakfast: Meal; lunch: Meal; dinner: Meal } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiCache = useRef<Map<string, Food>>(new Map());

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

  const handleSelect = (food: Food) => {
    setSelected(food); setQuery(food.name); setShowSuggestions(false); setAiError(null);
  };

  const searchWithAI = async (term: string) => {
    const key = normalize(term);
    if (!key || aiLoading) return;
    setAiError(null); setShowSuggestions(false);
    const cached = aiCache.current.get(key);
    if (cached) { handleSelect(cached); return; }
    setSelected(null); setAiLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: term.trim() }), signal: controller.signal });
      const text = await res.text();
      let data: any = null;
      try { data = JSON.parse(text); } catch { data = { error: `Respuesta inválida (HTTP ${res.status})` }; }
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      const food = data as Food;
      aiCache.current.set(key, food); handleSelect(food);
    } catch (e: any) {
      if (e?.name === 'AbortError') setAiError('La búsqueda tardó demasiado. Intenta de nuevo.');
      else setAiError(e?.message || 'No se pudo buscar con IA');
    } finally { clearTimeout(timer); setAiLoading(false); }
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
    setIngredientInput('');
    setMenuError(null);
  };

  const removeIngredient = (idx: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
    setMenuError(null);
  };

  const hasIngredient = (name: string) => ingredients.some((x) => normalize(x) === normalize(name));

  const generateMenu = async () => {
    setMenuError(null);

    if (menuMode === 'auto') {
      const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
      setMenu({ breakfast: pick(BREAKFASTS), lunch: pick(LUNCHES), dinner: pick(DINNERS) });
      setMenuSource(null);
      return;
    }

    if (ingredients.length === 0) {
      setMenuError('Agrega al menos un alimento para generar el menú.');
      return;
    }

    setMenuLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foods: ingredients, includeRecipes }),
        signal: controller.signal,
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
    } finally {
      clearTimeout(timer);
      setMenuLoading(false);
    }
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
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Combinaciones moleculares</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Busca cualquier alimento y descubre su acompañante ideal para aplanar la curva de glucosa. Si no está en la base local, la IA lo analiza al momento.</p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Buscar alimento</label>
              <div className="relative mt-2 max-w-xl">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><IconSearch /></span>
                <input type="text" aria-label="Buscar alimento" value={query}
                  onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); setAiError(null); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && query.trim()) { e.preventDefault(); if (filtered.length > 0) handleSelect(filtered[0]); else searchWithAI(query); } }}
                  placeholder="Ej. Remolacha, plátano verde, quinoa, kale..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400" />
                {showSuggestions && (
                  <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                    {suggestionsList.length > 0 ? suggestionsList.map((food) => (
                      <li key={food.id}>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelect(food)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50">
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
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => searchWithAI(query)} disabled={aiLoading} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-emerald-50 disabled:opacity-60">
                          <span className="text-emerald-600"><IconRobot /></span>
                          <div><p className="text-sm font-medium text-emerald-700">{aiLoading ? 'Buscando con IA...' : `Buscar "${query.trim()}" con IA`}</p><p className="text-xs text-slate-500">Análisis molecular para cualquier alimento</p></div>
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Prueba: remolacha, plátano verde, quinoa, salmón, kale…</p>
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

            {selected && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3"><span className="text-3xl">{selected.emoji}</span><div><h4 className="font-bold text-slate-900">{selected.name}</h4><p className="text-xs text-slate-500">{selected.category}</p></div></div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[selected.semaforo].bg} ${semaforoStyles[selected.semaforo].text} ${semaforoStyles[selected.semaforo].border}`}>{selected.semaforo.toUpperCase()}</span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">{selected.explanation}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">Acompañante molecular ideal</p>
                  <h4 className="mt-1 font-bold text-slate-900">{selected.companion}</h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.companionExamples.map((ex) => (<span key={ex} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">{ex}</span>))}
                  </div>
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <p className="text-[11px] font-semibold text-blue-700">Tip molecular</p>
                    <p className="mt-1 text-xs leading-relaxed text-blue-800">{selected.molecularTip}</p>
                  </div>
                </div>
                  <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm md:col-span-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Curva de glucosa estimada</p>
                      <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto de {selected.name} según la combinación</h4>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${semaforoStyles[selected.semaforo].bg} ${semaforoStyles[selected.semaforo].text} ${semaforoStyles[selected.semaforo].border}`}>{selected.semaforo.toUpperCase()}</span>
                  </div>
                  <p className="mt-3 max-w-3xl text-xs leading-relaxed text-slate-600">
                    {getChartExplanation(selected)}
                  </p>
                  <div className="mt-4"><GlucoseChart semaforo={selected.semaforo} /></div>
                  <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                    La línea discontinua marca el nivel de referencia alto; la curva de color muestra el pico sin acompañante molecular y la curva verde el efecto de añadir proteína, grasa saludable o fibra.
                  </p>
                </div>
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
                <button
                  onClick={() => { setMenuMode('auto'); setMenuError(null); }}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'auto' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  🎲 100% automático
                </button>
                <button
                  onClick={() => { setMenuMode('custom'); setMenuError(null); }}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${menuMode === 'custom' ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  🥕 Con mis alimentos
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm hover:border-emerald-300">
                <input
                  type="checkbox"
                  checked={includeRecipes}
                  onChange={(e) => setIncludeRecipes(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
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
                  <input
                    type="text"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addIngredient(ingredientInput); } }}
                    placeholder="Ej. pollo, arroz, aguacate..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400"
                  />
                  <button onClick={() => addIngredient(ingredientInput)} disabled={!ingredientInput.trim()} className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40">Añadir</button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Pulsa Enter o coma para añadir. Puedes agregar hasta 12 alimentos.</p>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Sugerencias rápidas</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK_FOODS.map((q) => {
                      const added = hasIngredient(q);
                      return (
                        <button key={q} onClick={() => addIngredient(q)} disabled={added} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${added ? 'cursor-default border-slate-200 bg-slate-100 text-slate-400' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'}`}>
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
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
              >
                {menuLoading ? (
                  <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" /> Generando...</>
                ) : (
                  <><IconSparkles /> {menuMode === 'auto' ? (menu ? 'Generar otro menú' : 'Generar menú molecular') : 'Generar menú con mis alimentos'}</>
                )}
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

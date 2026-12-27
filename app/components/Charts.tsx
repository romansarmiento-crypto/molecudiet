import type { Semaforo } from '../foods';

export function GlucoseChart({ semaforo, animate = true }: { semaforo: Semaforo; animate?: boolean }) {
  const peakY = semaforo === 'rojo' ? 24 : semaforo === 'amarillo' ? 50 : 72;
  const spikeColor = semaforo === 'rojo' ? '#ef4444' : '#f59e0b';
  const spikePath = `M0,100 C28,100 36,${peakY} 76,${peakY} C116,${peakY} 126,100 176,100 L320,100`;
  const flatPath = 'M0,100 C40,100 56,88 96,87 C136,86 158,92 204,94 C246,96 284,96 320,96';
  const isBalanced = semaforo === 'verde';
  const anim = animate ? 'animate-draw-line' : '';
  return (
    <div>
      <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="Curva de glucosa">
        <defs>
          <linearGradient id="glucosaArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="100" x2="320" y2="100" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
        <path d={`${flatPath} L320,100 L0,100 Z`} fill="url(#glucosaArea)" stroke="none" />
        {!isBalanced && (<><path d={spikePath} fill="none" stroke={spikeColor} strokeWidth="2.5" strokeLinecap="round" className={anim} /><circle cx="76" cy={peakY} r="4" fill={spikeColor} /></>)}
        <path d={flatPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" className={anim} />
        <circle cx="96" cy="87" r="4" fill="#10b981" />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        {!isBalanced && (<span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: spikeColor }} /> Sin acompañante</span>)}
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> {isBalanced ? 'Curva estable' : 'Con acompañante molecular'}</span>
      </div>
    </div>
  );
}

export function GlucoseCompareChart({ peakA, peakB, animate = true }: { peakA: number; peakB: number; animate?: boolean }) {
  const yA = 100 - (peakA / 100) * 80;
  const yB = 100 - (peakB / 100) * 80;
  const pathFor = (y: number) => `M0,100 C28,100 36,${y} 76,${y} C116,${y} 126,100 176,100 L320,100`;
  const anim = animate ? 'animate-draw-line' : '';
  return (
    <div>
      <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="Comparación de curvas de glucosa">
        <line x1="0" y1="100" x2="320" y2="100" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
        <path d={pathFor(yA)} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 4" className={anim} />
        <path d={pathFor(yB)} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" className={anim} />
        <circle cx="76" cy={yA} r="4" fill="#94a3b8" />
        <circle cx="76" cy={yB} r="4" fill="#10b981" />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-400" /> Plato A (original)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Plato B (alternativa)</span>
      </div>
    </div>
  );
}

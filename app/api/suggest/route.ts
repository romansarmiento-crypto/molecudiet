import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const TOTAL_BUDGET_MS = 25000;
const CALL_TIMEOUT_MS = 12000;

function cleanModel(m?: string) {
  return (m || '').trim().replace(/^models\//, '');
}

function extractText(data: any): string {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((p: any) => !p?.thought)
    .map((p: any) => p?.text || '')
    .join('')
    .trim();
}

async function callGemini(url: string, payload: any, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: 'no-store',
    });
    const text = await res.text();
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
    return { res, data, text };
  } finally {
    clearTimeout(timer);
  }
}

function mensajeEspanol(code?: number, status?: string, _detalle?: string): string {
  if (code === 429) return 'Se agotó la cuota gratuita de IA por ahora. Intenta más tarde o usa el modo sin IA.';
  if (code === 403 || code === 401) return 'La clave de IA no es válida o no tiene permisos. Revisa GEMINI_API_KEY en Vercel.';
  if (code === 503 || status === 'UNAVAILABLE') return 'La IA está saturada en este momento. Espera unos segundos y pulsa Reintentar, o usa el modo sin IA.';
  if (code === 404) return 'El modelo de IA no está disponible con tu clave. Reintenta más tarde.';
  if (code === 504) return 'La IA tardó demasiado en responder. Intenta de nuevo o usa el modo sin IA.';
  return 'No se pudo contactar con la IA. Reintenta o usa el modo sin IA.';
}
export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const { name } = await req.json();
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Nombre inválido.' }, { status: 400 });
    }
    const query = name.trim();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta GEMINI_API_KEY en Vercel. Ve a Settings → Environment Variables, agrégala y luego haz Redeploy.' },
        { status: 500 }
      );
    }

    const prompt = `Eres un experto en nutrición molecular. Analiza el alimento o bebida: "${query}".
Devuelve EXCLUSIVAMENTE un JSON válido (sin markdown, sin texto extra) con esta forma exacta:
{
  "name": "Nombre del alimento en español (capitalizado)",
  "emoji": "Un emoji representativo",
  "category": "Categoría corta (ej: Verdura, Leguminosa, Cereal integral, Proteína magra, Grasa saludable, Fruta, Bebida azucarada, Ultraprocesado)",
  "semaforo": "verde" | "amarillo" | "rojo",
  "companion": "Acompañante molecular ideal en pocas palabras",
  "companionExamples": ["Ejemplo 1", "Ejemplo 2", "Ejemplo 3", "Ejemplo 4"],
  "explanation": "Explicación breve (máx 2 frases) del impacto glucémico y cómo combinarlo.",
  "molecularTip": "Tip molecular breve (máx 2 frases) sobre el mecanismo."
}
Reglas:
- semaforo "verde" si tiene bajo índice glucémico o es proteína/grasa/verdura/fibra.
- "amarillo" si es carbohidrato moderado que necesita acompañante.
- "rojo" si es ultraprocesado, azúcar libre o alto índice glucémico.
- Responde en español.`;

    const contents = [{ role: 'user', parts: [{ text: prompt }] }];

    const candidateModels = Array.from(
      new Set(
        [
          cleanModel(process.env.GEMINI_MODEL),
          'gemini-3.5-flash-lite',
          'gemini-3-flash',
          'gemini-2.5-flash-lite',
          'gemini-2.0-flash',
        ].filter(Boolean)
      )
    );
    const payloadVariants = [
      {
        contents,
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingBudget: 0 },
        },
      },
      {
        contents,
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      },
    ];

    let rawText = '';
    let lastError = '';
    let lastCode: number | undefined;
    let lastStatus = '';

    outer: for (const model of candidateModels) {
      for (const payload of payloadVariants) {
        if (Date.now() - startedAt > TOTAL_BUDGET_MS) break outer;
        const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
        const timeout = Math.max(3000, Math.min(CALL_TIMEOUT_MS, remaining));

        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const { res, data, text } = await callGemini(url, payload, timeout);

          if (res.ok) {
            rawText = extractText(data);
            if (rawText) break outer;
            lastError = 'Respuesta vacía de la IA';
            continue;
          }

          const e = data?.error;
          lastCode = e?.code ?? res.status;
          lastStatus = e?.status || '';
          lastError = e?.message || text?.slice(0, 300) || `HTTP ${res.status}`;

          if (res.status === 401 || res.status === 403 || res.status === 429) break outer;
          if (res.status === 400 || res.status === 404) continue;
          if (res.status === 503 || res.status >= 500) continue;
        } catch (err: any) {
          if (err?.name === 'AbortError') {
            lastError = 'Timeout';
            lastCode = 504;
          } else {
            lastError = err?.message || 'Error de red';
          }
        }
      }
    }

    if (!rawText) {
      return NextResponse.json(
        { error: mensajeEspanol(lastCode, lastStatus, lastError), detail: lastError, code: lastCode },
        { status: lastCode === 503 ? 503 : lastCode === 429 ? 429 : 502 }
      );
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        return NextResponse.json({ error: 'La IA no devolvió un JSON válido.' }, { status: 502 });
      }
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        return NextResponse.json({ error: 'No se pudo interpretar el JSON de la IA.' }, { status: 502 });
      }
    }

    const result = {
      id: 'ai-' + String(parsed.name || query).toLowerCase().replace(/\s+/g, '-'),
      name: parsed.name || query,
      emoji: parsed.emoji || '🍽️',
      category: parsed.category || 'Alimento',
      semaforo: ['verde', 'amarillo', 'rojo'].includes(parsed.semaforo) ? parsed.semaforo : 'amarillo',
      companion: parsed.companion || 'Proteína + grasa saludable + fibra',
      companionExamples:
        Array.isArray(parsed.companionExamples) && parsed.companionExamples.length
          ? parsed.companionExamples.slice(0, 6).map(String)
          : ['Proteína magra', 'Grasa saludable', 'Verduras', 'Fibra'],
      explanation: parsed.explanation || '',
      molecularTip: parsed.molecularTip || '',
    };

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Error inesperado: ' + (err?.message || 'desconocido') },
      { status: 500 }
    );
  }
}

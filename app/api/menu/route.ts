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
    const body = await req.json();
    const foods = body?.foods;
    const includeRecipes = Boolean(body?.includeRecipes);
    const profile = body?.profile;

    if (!Array.isArray(foods) || foods.length === 0) {
      return NextResponse.json({ error: 'Debes agregar al menos un alimento.' }, { status: 400 });
    }

    const list = foods.map((f: any) => String(f).trim()).filter(Boolean).slice(0, 12);
    if (list.length === 0) {
      return NextResponse.json({ error: 'Debes agregar al menos un alimento.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta GEMINI_API_KEY en Vercel. Ve a Settings → Environment Variables, agrégala y luego haz Redeploy.' },
        { status: 500 }
      );
    }

    const recipeRule = includeRecipes
      ? `Incluye en cada comida un campo "recipe" con un array de 3 a 5 pasos cortos de preparación en español (máx 15 palabras por paso).`
      : `No incluyas el campo "recipe".`;

    const ingredientsRule = `Incluye SIEMPRE en cada comida un campo "ingredients" con un array de 2 a 6 nombres de alimentos principales en español (solo el nombre del alimento, sin cantidades, sin marcas, sin frases).`;

    const profileBlock = profile && profile.name
      ? `\n\nPERFIL METABÓLICO DEL USUARIO:\n- Nombre: ${profile.name}\n${profile.description ? `- Descripción: ${profile.description}\n` : ''}${Array.isArray(profile.prioritize) && profile.prioritize.length ? `- Bioactivos prioritarios: ${profile.prioritize.join(', ')}\n` : ''}${Array.isArray(profile.tips) && profile.tips.length ? `- Consejos: ${profile.tips.join(' ')}\n` : ''}${profile.caution ? `- Precaución: ${profile.caution}\n` : ''}Ten en cuenta este perfil al generar el menú: prioriza alimentos ricos en los bioactivos prioritarios y respeta las precauciones.`
      : '';

    const shape = includeRecipes
      ? `{
  "breakfast": { "name": "Nombre del desayuno", "desc": "Explicación molecular breve", "emoji": "Un emoji", "ingredients": ["ingrediente 1", "ingrediente 2"], "recipe": ["paso 1", "paso 2", "paso 3"] },
  "lunch": { "name": "...", "desc": "...", "emoji": "...", "ingredients": ["..."], "recipe": ["..."] },
  "dinner": { "name": "...", "desc": "...", "emoji": "...", "ingredients": ["..."], "recipe": ["..."] }
}`
      : `{
  "breakfast": { "name": "Nombre del desayuno", "desc": "Explicación molecular breve", "emoji": "Un emoji", "ingredients": ["ingrediente 1", "ingrediente 2"] },
  "lunch": { "name": "...", "desc": "...", "emoji": "...", "ingredients": ["..."] },
  "dinner": { "name": "...", "desc": "...", "emoji": "...", "ingredients": ["..."] }
}`;

    const prompt = `Eres un experto en nutrición molecular. Genera un menú diario (desayuno, almuerzo y cena) que use como base o acompañamiento estos alimentos del usuario: ${list.join(', ')}.
Cada comida debe seguir el principio molecular: proteína + grasa saludable + carbohidrato inteligente + fibra.
Devuelve EXCLUSIVAMENTE un JSON válido (sin markdown, sin texto extra) con esta forma exacta:
${shape}${profileBlock}
Reglas:
- Usa los alimentos indicados por el usuario en al menos una comida (idealmente en varias).
- Si el usuario da alimentos que no combinan entre sí, acompáñalos con proteína/grasa/fibra para aplanar la glucosa.
- ${recipeRule}
- ${ingredientsRule}
- Responde en español.
- Descripciones cortas (máx 12 palabras) que mencionen el principio molecular.`;

    const contents = [{ role: 'user', parts: [{ text: prompt }] }];

    const candidateModels = Array.from(
      new Set(
        [
          cleanModel(process.env.GEMINI_MODEL),
          'gemini-3.5-flash-lite',
          'gemini-3.8-flash',
          'gemini-2.5-flash',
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

    const normalizeMeal = (m: any, fallbackEmoji: string) => {
      const base: any = {
        name: String(m?.name || 'Comida molecular'),
        desc: String(m?.desc || 'Proteína + grasa + fibra'),
        emoji: String(m?.emoji || fallbackEmoji),
      };
      if (includeRecipes && Array.isArray(m?.recipe) && m.recipe.length > 0) {
        base.recipe = m.recipe.slice(0, 8).map((s: any) => String(s).trim()).filter(Boolean);
      }
      if (Array.isArray(m?.ingredients) && m.ingredients.length > 0) {
        base.ingredients = m.ingredients.slice(0, 10).map((s: any) => String(s).trim()).filter(Boolean);
      }
      return base;
    };

    const result = {
      breakfast: normalizeMeal(parsed.breakfast, '🍳'),
      lunch: normalizeMeal(parsed.lunch, '🍱'),
      dinner: normalizeMeal(parsed.dinner, '🍽️'),
    };

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Error inesperado: ' + (err?.message || 'desconocido') },
      { status: 500 }
    );
  }
}

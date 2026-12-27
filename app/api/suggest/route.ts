import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

function parseGoogleError(data: any, fallbackText: string) {
  const e = data?.error;
  if (e) {
    return {
      code: typeof e.code === 'number' ? e.code : undefined,
      status: e.status || '',
      message: e.message || fallbackText,
    };
  }
  return { code: undefined, status: '', message: fallbackText };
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

export async function POST(req: Request) {
  const startedAt = Date.now();

  try {
    const { name } = await req.json();
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Nombre inválido' }, { status: 400 });
    }
    const query = name.trim();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Falta GEMINI_API_KEY en Vercel. Ve a Settings → Environment Variables, agrégala y luego haz Redeploy.',
        },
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
  "companion": "Acompañante molecular ideal en pocas palabras (ej: Proteína + grasa saludable)",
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

    const preferredModels = [
      cleanModel(process.env.GEMINI_MODEL),
      'gemini-3.8-flash',
      'gemini-3.8-flash-lite',
      'gemini-2.5-flash',
      'gemini-2.0-flash-lite',
    ].filter(Boolean);

    const models = Array.from(new Set(preferredModels));

    let rawText = '';
    let lastError = '';
    let lastCode: number | undefined;
    let lastStatus = '';

    outer: for (const model of models) {
      const payloadVariants = [
        {
          contents,
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
          },
        },
        {
          contents,
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        },
        {
          contents,
          generationConfig: { temperature: 0.2 },
        },
      ];

      for (const payload of payloadVariants) {
        if (Date.now() - startedAt > 42000) break outer;

        for (let attempt = 1; attempt <= 2; attempt++) {
          if (Date.now() - startedAt > 42000) break outer;

          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const { res, data, text } = await callGemini(url, payload, 18000);

            if (res.ok) {
              rawText = extractText(data);
              if (rawText) break outer;
              lastError = 'Respuesta vacía de la IA';
              break;
            }

            const parsedErr = parseGoogleError(data, text?.slice(0, 300) || `HTTP ${res.status}`);
            lastCode = parsedErr.code ?? res.status;
            lastStatus = parsedErr.status;
            lastError = parsedErr.message;

            // 404 / 400: modelo o configuración no soportada -> siguiente variante/modelo
            if (res.status === 400 || res.status === 404) break;

            // 503 (saturado) o 500: reintentar tras una pequeña espera
            if ((res.status === 503 || res.status >= 500) && attempt < 2) {
              await sleep(1200 * attempt);
              continue;
            }

            // 429: cuota agotada
            if (res.status === 429) break outer;

            break;
          } catch (err: any) {
            if (err?.name === 'AbortError') {
              lastError = 'La IA tardó demasiado en responder (timeout).';
            } else {
              lastError = err?.message || 'Error de red';
            }
            if (attempt < 2) {
              await sleep(1000 * attempt);
              continue;
            }
            break;
          }
        }
      }
    }

    if (!rawText) {
      const saturated = lastCode === 503 || lastStatus === 'UNAVAILABLE';
      const friendly = saturated
        ? 'La IA de Google está saturada en este momento (error 503). Suele ser temporal: espera 10-20 segundos y pulsa Reintentar.'
        : `No se pudo obtener respuesta de la IA. Detalle: ${lastError || 'desconocido'}`;

      return NextResponse.json(
        { error: friendly, detail: lastError, code: lastCode },
        { status: saturated ? 503 : 502 }
      );
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        return NextResponse.json(
          { error: 'La IA no devolvió JSON válido.' },
          { status: 502 }
        );
      }
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        return NextResponse.json(
          { error: 'No se pudo interpretar el JSON de la IA.' },
          { status: 502 }
        );
      }
    }

    const result = {
      id: 'ai-' + String(parsed.name || query).toLowerCase().replace(/\s+/g, '-'),
      name: parsed.name || query,
      emoji: parsed.emoji || '🍽️',
      category: parsed.category || 'Alimento',
      semaforo: ['verde', 'amarillo', 'rojo'].includes(parsed.semaforo)
        ? parsed.semaforo
        : 'amarillo',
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

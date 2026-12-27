import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Nombre inválido' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta GEMINI_API_KEY en el servidor. Revisa Vercel > Settings > Environment Variables y vuelve a desplegar.' },
        { status: 500 }
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

    const prompt = `Eres un experto en nutrición molecular. Analiza el alimento o bebida: "${name}".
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

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) {
        return NextResponse.json(
          { error: 'Cuota gratuita de IA agotada por ahora. Intenta más tarde.' },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: 'Error de IA: ' + text.slice(0, 200) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) {
      return NextResponse.json({ error: 'Respuesta vacía de la IA' }, { status: 502 });
    }

    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) {
        return NextResponse.json({ error: 'La IA no devolvió JSON válido' }, { status: 502 });
      }
      parsed = JSON.parse(match[0]);
    }

    const result = {
      id: 'ai-' + String(parsed.name || name).toLowerCase().replace(/\s+/g, '-'),
      name: parsed.name || name,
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

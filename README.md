# 🧬 MolecuDiet

**Nutrición molecular inteligente** — Aplana tu glucosa combinando alimentos según la ciencia molecular.

Prototipo educativo que calcula carga glucémica, equilibrio molecular, crononutrición y una curva de glucosa estimada a partir de los alimentos que combinas en un plato.

> ⚠️ **Aviso**: MolecuDiet es un **prototipo educativo**. No sustituye consejo médico ni diagnóstico clínico. Las recomendaciones son orientativas y deben ser validadas por un profesional de la salud antes de aplicarse.

🌐 **Demo**: [molecudiet.vercel.app](https://molecudiet.vercel.app)

---

## ✨ Qué hace

| Pestaña | Función |
|---|---|
| **Calculadora** | Construye un plato con hasta 10 alimentos. Calcula carga glucémica, equilibrio molecular (proteína + grasa + fibra), puntuación 0-100, crononutrición, curva de glucosa estimada y comparación A/B. |
| **Menú** | Genera un menú diario (desayuno, almuerzo, cena) en modo automático (filtra por perfil metabólico) o con tus propios alimentos usando IA (Gemini). |
| **Compras** | Combina varios platos guardados en una lista de compras agrupada por secciones del supermercado. |
| **Aprende** | 12 micro-lecciones sobre índice glucémico, almidón resistente, orden de comida, sinergias, mitos, etc. + sección de fuentes. |

**Extras**:
- **26 perfiles metabólicos** (resistencia a la insulina, diabetes tipo 2, embarazo, vegano, hipertensión, etc.) que personalizan el puntaje, generan alertas y filtran el menú automático.
- **Búsqueda con IA** para alimentos que no están en el catálogo local (~150 alimentos).
- **Persistencia** de platos guardados y del plato actual en `localStorage`.
- **URL routing** de pestañas (`?tab=calc`, `?tab=menu`, etc.).

---

## 🚀 Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript 5**
- **Tailwind CSS 3**
- **Google Gemini API** (para búsqueda de alimentos y generación de menús)
- **Vercel** (deploy)

---

## 🛠️ Correr en local

### Requisitos

- Node.js 18+
- npm o pnpm
- Una API key de [Google AI Studio](https://aistudio.google.com/apikey) (gratuita)

### Pasos

```bash
git clone https://github.com/romansarmiento-crypto/molecudiet.git
cd molecudiet
npm install

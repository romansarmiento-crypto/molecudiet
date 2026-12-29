export const metadata = {
  title: 'Privacidad · MolecuDiet',
  description: 'Qué datos envía MolecuDiet a la IA y qué guarda en tu navegador.',
};

export default function Privacidad() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Política de privacidad</h1>
      <p className="mt-4">
        MolecuDiet es un prototipo educativo. Esta página explica qué datos se envían a la IA y qué se guarda en tu navegador.
      </p>

      <h2 className="mt-8 text-lg font-bold text-slate-900">1. Qué se envía a la IA</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>
          <strong>Buscar con IA</strong>: el nombre del alimento que escribes viaja a la API de Google Gemini para analizarlo. No se envía nada más.
        </li>
        <li>
          <strong>Menú con tus alimentos</strong>: la lista de alimentos que escribes viaja a Google Gemini para generar el menú. No se envía tu nombre, edad ni perfil.
        </li>
        <li>
          <strong>Perfil metabólico</strong>: se usa solo en tu navegador (estado en memoria). No se envía a ningún servidor ni se guarda en localStorage. Si en el futuro se usara para personalizar la IA, se indicaría aquí.
        </li>
      </ul>

      <h2 className="mt-8 text-lg font-bold text-slate-900">2. Qué se guarda en tu navegador</h2>
      <p className="mt-2">
        Los platos guardados se almacenan en <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">localStorage</code> bajo la clave{' '}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">molecudiet_saved_plates_v1</code>. No salen de tu dispositivo. Puedes borrarlos limpiando los datos del sitio en tu navegador.
      </p>

      <h2 className="mt-8 text-lg font-bold text-slate-900">3. Qué NO se hace</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>No hay cuentas ni inicio de sesión.</li>
        <li>No hay cookies ni analítica de terceros.</li>
        <li>No se venden datos.</li>
      </ul>

      <h2 className="mt-8 text-lg font-bold text-slate-900">4. Aviso médico</h2>
      <p className="mt-2">
        MolecuDiet no sustituye consejo médico. Las recomendaciones son educativas y orientativas. Consulta con un profesional de la salud antes de hacer cambios en tu alimentación.
      </p>

      <a href="/" className="mt-10 inline-block rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
        ← Volver a MolecuDiet
      </a>
    </main>
  );
}

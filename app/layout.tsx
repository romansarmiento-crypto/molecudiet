import './globals.css';

export const metadata = {
  title: 'MolecuDiet · Nutrición molecular inteligente',
  description:
    'Aplana tu glucosa combinando alimentos según la ciencia molecular. Calculadora, menú, semáforo y micro-lecciones.',
  applicationName: 'MolecuDiet',
  keywords: ['nutrición molecular', 'índice glucémico', 'carga glucémica', 'glucosa', 'insulina'],
  openGraph: {
    title: 'MolecuDiet · Nutrición molecular inteligente',
    description: 'Aplana tu glucosa combinando alimentos según la ciencia molecular.',
    type: 'website',
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%2310b981'/><text y='76' x='50' text-anchor='middle' font-size='62'>🧬</text></svg>",
  },
};

export const viewport = {
  themeColor: '#10b981',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

import './globals.css';

export const metadata = {
  title: 'MolecuDiet · Nutrición Molecular',
  description: 'Aplana tu glucosa con ciencia molecular',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Plataforma de Notícias',
  description: 'Consulta de notícias organizadas por categorias'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}


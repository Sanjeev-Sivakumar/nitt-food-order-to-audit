import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Order-to-Audit System | Centre for Digital Infrastructure, NIT Trichy',
  description: 'Integrated Order-to-Audit System for Small Food Manufacturer (Murukku Factory)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}

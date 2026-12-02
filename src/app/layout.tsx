import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'AI Apparel Design Studio — Commercial Fashion-Tech Atelier',
  description: 'Editorial apparel design, layered canvas editor, and print-ready production suite.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} dark`}>
      <body className="bg-[#101010] text-[#F5F5F5] font-sans antialiased selection:bg-[#E8E4DC] selection:text-[#101010]">
        {children}
      </body>
    </html>
  );
}

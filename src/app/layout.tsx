import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TaxMate AI — Australian Freelancer Tax Assistant',
  description: 'AI-powered tax and BAS assistant for Australian freelancers and sole traders. Track GST, calculate BAS, never miss an ATO deadline.',
  keywords: ['Australia tax', 'BAS lodgement', 'GST calculator', 'sole trader tax', 'freelancer tax Australia', 'ATO', 'TaxMate'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className="h-full">
      <body className="min-h-full bg-gray-50 antialiased">
        {children}
      </body>
    </html>
  );
}

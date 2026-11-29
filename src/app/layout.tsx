import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Urban Quality Assistant | Environmental Intelligence',
  description: 'Explore air quality index calculations, atmospheric model estimates, and local environmental conditions.',
  keywords: ['Air Quality', 'AQI', 'PM2.5', 'Environmental Information', 'Atmospheric Models'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

import './globals.css';

export const metadata = {
  title: 'بازرگانی مولایی | فروشگاه اینترنتی ابزار و تجهیزات',
  description: 'خرید آنلاین ابزار، لوازم برق و تجهیزات ساختمانی از بازرگانی مولایی'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

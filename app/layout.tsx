import { Inter } from "next/font/google";
import "./globals.css";

// Google Fonts'tan Inter yazı tipini projemize dahil ediyoruz
const inter = Inter({ subsets: ["latin"] });

// SEO ve Tarayıcı Sekme Ayarları (Hocanın istediği Madde 14 ve 39)
export const metadata = {
  title: "UNData PRO | Küresel Göç Analiz Paneli",
  description: "YBS Karar Destek Sistemleri Projesi - Kübra Güven",
  icons: {
    icon: "/favicon.ico", // Eğer bir ikonun varsa buraya ekleyebilirsin
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        {/* Sayfa içerikleri (page.tsx) buradaki children kısmına gelir */}
        {children}
      </body>
    </html>
  );
}
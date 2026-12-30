import { Poppins, Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import NavigationProgress from "@/components/NavigationProgress";

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Meglit Couture | Palazzo & Premium Fabrics",
  description: "Discover elegance with Meglit Couture's exclusive palazzo collections and premium branded fabrics. Redefining fashion with African sophistication.",
  keywords: "palazzo, fashion, fabrics, ankara, lace, couture, Nigerian fashion",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}

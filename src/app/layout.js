// src/app/layout.js
import { Hanken_Grotesk } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "Apartae | Better stays in Lagos",
    template: "%s | Apartae",
  },
  description:
    "Discover reviewed shortlet apartments across Lagos and send a booking request in minutes.",
  applicationName: "Apartae",
  keywords: ["Lagos", "shortlet", "serviced apartments", "short stay", "accommodation"],
};

export const viewport = {
  themeColor: "#fbfaf8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body className="min-h-screen bg-paper text-ink">
        <AuthProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
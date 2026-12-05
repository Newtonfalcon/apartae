import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "Apartae | Premium Lagos Stays",
    template: "%s | Apartae",
  },
  description:
    "Discover and book premium shortlet apartments across Lagos, Nigeria.",
  applicationName: "Apartae",
  keywords: ["Lagos", "shortlet", "Airbnb", "apartments", "accommodation"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-zinc-950">{children}</body>
    </html>
  );
}

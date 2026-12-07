import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SalonFlow – Salon Management", description: "Salon bookings, customer follow-ups and subscriptions" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
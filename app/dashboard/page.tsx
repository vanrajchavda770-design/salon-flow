import Link from "next/link";
import { requireUser } from "@/lib/auth";
export default async function Dashboard() {
  let salon = "Your Salon", role = "owner";
  try {
    const { membership } = await requireUser();
    salon = (membership as any).salons?.name || salon; role = membership.role;
  } catch {
    return <main className="wrap"><div className="card"><h1>SalonFlow Dashboard</h1><p>Please sign in through the configured Supabase Auth screen to continue.</p><p className="muted">The protected APIs enforce login and subscription status.</p><Link href="/">Home</Link></div></main>;
  }
  return <main className="wrap">
    <p className="muted">SALON OWNER PANEL · {role}</p><h1>{salon}</h1>
    <div className="grid">
      <div className="card"><p className="muted">Customers</p><h2>Manage customers</h2><Link href="/customers">Open customer list →</Link></div>
      <div className="card"><p className="muted">Appointments</p><h2>Manage bookings</h2><Link href="/appointments">Open appointments →</Link></div>
      <div className="card"><p className="muted">Subscription</p><h2>₹1,000 / month</h2><p className="muted">QR or online payment; zero grace days.</p></div>
    </div>
  </main>;
}
import Link from "next/link";
export default function Home() {
  return <main className="wrap">
    <div className="card" style={{background:"#762b35",color:"white"}}>
      <p style={{opacity:.8}}>MULTI-SALON MANAGEMENT PLATFORM</p>
      <h1>SalonFlow</h1>
      <p>Bookings, customer history, follow-up reminders and monthly subscription control.</p>
      <Link href="/dashboard"><button className="btn" style={{background:"#c5a15d",color:"#241b13"}}>Open Dashboard</button></Link>
    </div>
    <div className="grid" style={{marginTop:18}}>
      {["Customer Registration","Appointment Calendar","WhatsApp & SMS Reminders","Subscription & Payments"].map(x=><div className="card" key={x}><h3>{x}</h3><p className="muted">Available after salon owner login.</p></div>)}
    </div>
    <p className="muted">Demo landing page. Configure Supabase authentication and create your first salon before production use.</p>
  </main>;
}
import { requireUser } from "@/lib/auth";

export default async function ServicesPage() {
  try {
    const { supabase, membership } = await requireUser();
    const { data } = await supabase.from("services").select("id, name, category, price_paise, duration_minutes").eq("salon_id", membership.salon_id);
    return (
      <main className="wrap">
        <h1>My Salon Rates (Manual)</h1>
        <p className="muted">Each salon sets its own service prices manually.</p>
        <div className="card">
          {(data || []).length === 0 ? <p className="muted">No services added yet.</p> : (data || []).map((s: any) => (
            <p key={s.id}><strong>{s.name}</strong> ({s.category}) · ₹{s.price_paise / 100} · {s.duration_minutes} mins</p>
          ))}
        </div>
      </main>
    );
  } catch {
    return <main className="wrap"><div className="card">Please sign in with an active salon subscription.</div></main>;
  }
}

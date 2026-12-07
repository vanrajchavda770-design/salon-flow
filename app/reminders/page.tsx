import { requireUser } from "@/lib/auth";

export default async function RemindersPage() {
  try {
    const { supabase, membership } = await requireUser();
    const cutoff15 = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from("customers")
      .select("id, full_name, phone, last_visit_at")
      .eq("salon_id", membership.salon_id)
      .eq("marketing_consent", true)
      .or(`last_visit_at.is.null,last_visit_at.lte.${cutoff15}`);

    return (
      <main className="wrap">
        <h1>WhatsApp Community &amp; 15/30-Day Reminders</h1>
        <div className="card">
          {(data || []).map((c: any) => (
            <p key={c.id}>
              {c.full_name} ({c.phone}) — <a href={`https://wa.me/${c.phone}?text=${encodeURIComponent("Hi " + c.full_name + ", time for your salon visit!")}`} target="_blank">Send on WhatsApp →</a>
            </p>
          ))}
        </div>
      </main>
    );
  } catch {
    return <main className="wrap"><div className="card">Please sign in with an active salon subscription.</div></main>;
  }
}

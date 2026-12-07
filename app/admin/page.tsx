import { requireSuperAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function SuperAdminPage() {
  try {
    await requireSuperAdmin();
    const admin = createAdminClient();
    const [{ data: salons }, { data: payments }] = await Promise.all([
      admin.from("salons").select("id, name, owner_name, phone, status, subscriptions(status, current_period_end)").order("created_at", { ascending: false }),
      admin.from("payments").select("id, salon_id, amount_paise, utr_number, status, created_at").order("created_at", { ascending: false }).limit(50)
    ]);

    return (
      <main className="wrap">
        <p className="muted">SUPER ADMIN CONTROL</p>
        <h1>Salons &amp; ₹1,000 UPI Approvals</h1>
        <div className="card" style={{ marginBottom: 18 }}>
          <h3>Registered Salons ({salons?.length || 0})</h3>
          {(salons || []).map((s: any) => (
            <p key={s.id}>
              <strong>{s.name}</strong> · {s.owner_name} ({s.phone}) · Status: {s.status} · Ends: {s.subscriptions?.[0]?.current_period_end || "Not active"}
            </p>
          ))}
        </div>
        <div className="card">
          <h3>UPI QR Payment Proofs ({payments?.length || 0})</h3>
          {(payments || []).map((p: any) => (
            <p key={p.id}>
              ₹{(p.amount_paise || 0) / 100} · UTR: {p.utr_number} · Status: <strong>{p.status}</strong>
            </p>
          ))}
        </div>
      </main>
    );
  } catch {
    return <main className="wrap"><div className="card">Super Admin access required.</div></main>;
  }
}

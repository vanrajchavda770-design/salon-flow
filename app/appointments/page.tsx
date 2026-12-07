import { requireUser } from "@/lib/auth";
export default async function Appointments() {
  try {
    const { supabase } = await requireUser();
    const { data } = await supabase.from("appointments").select("id,starts_at,status,customers(full_name),services(name)").order("starts_at").limit(100);
    return <main className="wrap"><h1>Appointments</h1><div className="card">{(data||[]).map((a:any)=><p key={a.id}>{new Date(a.starts_at).toLocaleString()} · {a.customers?.full_name} · {a.services?.name} · {a.status}</p>)}</div></main>;
  } catch { return <main className="wrap"><div className="card">Please sign in with an active salon subscription.</div></main>; }
}
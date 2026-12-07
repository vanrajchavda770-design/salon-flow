import { requireUser } from "@/lib/auth";
export default async function Customers() {
  try {
    const { supabase } = await requireUser();
    const { data } = await supabase.from("customers").select("id,full_name,phone,created_at").order("created_at",{ascending:false}).limit(100);
    return <main className="wrap"><h1>Customers</h1><div className="card"><form action="/api/customers" method="post">
      <label>Customer name</label><input className="field" name="full_name" required/>
      <label>Mobile number (with country code, e.g. 9198xxxxxx)</label><input className="field" name="phone" required/>
      <label><input type="checkbox" name="marketing_consent" value="yes"/> Customer agrees to receive service reminders and offers</label><p><button className="btn">Save customer</button></p>
    </form></div><h2>Recent customers</h2><div className="card">{(data||[]).map((c:any)=><p key={c.id}>{c.full_name} · {c.phone}</p>)}</div></main>;
  } catch { return <main className="wrap"><div className="card">Please sign in. Your subscription must be active to access customer records.</div></main>; }
}
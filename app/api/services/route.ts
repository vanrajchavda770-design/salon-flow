import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    const { supabase, membership } = await requireUser();
    const { data, error } = await supabase
      .from("services")
      .select("id, name, category, price_paise, duration_minutes, active")
      .eq("salon_id", membership.salon_id)
      .order("created_at", { ascending: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ services: data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const { supabase, membership } = await requireUser();
    const body = await req.json();
    const pricePaise = Math.max(0, Math.round(Number(body.priceInr || 0) * 100));
    const { data, error } = await supabase
      .from("services")
      .insert({
        salon_id: membership.salon_id,
        name: String(body.name || "").trim(),
        category: String(body.category || "General").trim(),
        price_paise: pricePaise,
        duration_minutes: Number(body.durationMinutes || 30),
        active: true
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ service: data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { supabase, membership } = await requireUser();
    const url = new URL(req.url);
    const days = Number(url.searchParams.get("days") || 15);
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from("customers")
      .select("id, full_name, phone, last_visit_at, marketing_consent")
      .eq("salon_id", membership.salon_id)
      .eq("marketing_consent", true)
      .or(`last_visit_at.is.null,last_visit_at.lte.${cutoff}`);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ dueCustomers: data || [], intervalDays: days });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

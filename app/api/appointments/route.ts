import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { apiError } from "@/lib/http";

export async function POST(req: NextRequest) {
  try {
    const { membership, supabase } = await requireUser();
    const body = await req.json();
    if (!body.customer_id || !body.service_id || !body.starts_at) return NextResponse.json({error:"customer_id, service_id and starts_at are required"},{status:400});
    const { data, error } = await supabase.from("appointments").insert({
      salon_id: membership.salon_id, customer_id: body.customer_id,
      service_id: body.service_id, starts_at: body.starts_at, status:"booked"
    }).select().single();
    if (error) throw error;
    return NextResponse.json({appointment:data},{status:201});
  } catch(e) { return apiError(e); }
}
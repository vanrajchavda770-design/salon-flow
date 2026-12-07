import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    // Allow even expired salon owners to submit ₹1,000 UPI proof
    const { supabase, membership } = await getAuthContext();
    const body = await req.json();
    const utr = String(body.utrNumber || "").trim();
    if (!utr) return NextResponse.json({ error: "UTR number required" }, { status: 400 });

    const { data, error } = await supabase
      .from("payments")
      .insert({
        salon_id: membership.salon_id,
        provider: "manual_qr",
        utr_number: utr,
        proof_url: body.proofUrl || null,
        amount_paise: 100000, // ₹1,000
        status: "pending_verification"
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ payment: data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

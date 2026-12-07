import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { apiError } from "@/lib/http";

export async function POST(req: NextRequest) {
  try {
    const { membership, supabase } = await requireUser();
    const form = await req.formData();
    const full_name = String(form.get("full_name") || "").trim();
    const phone = String(form.get("phone") || "").replace(/[^\d+]/g, "");
    const marketing_consent = form.get("marketing_consent") === "yes";
    if (!full_name || phone.replace(/\D/g,"").length < 10) return NextResponse.json({error:"Valid name and mobile number required"},{status:400});
    const { error } = await supabase.from("customers").insert({
      salon_id: membership.salon_id, full_name, phone, marketing_consent,
      consent_recorded_at: marketing_consent ? new Date().toISOString() : null
    });
    if (error) throw error;
    return NextResponse.redirect(new URL("/customers?saved=1", req.url), 303);
  } catch(e) { return apiError(e); }
}
import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const { user } = await requireSuperAdmin();
    const admin = createAdminClient();
    const { paymentId, action } = await req.json();

    const { data: payment } = await admin
      .from("payments")
      .select("id, salon_id, status")
      .eq("id", paymentId)
      .single();

    if (!payment || payment.status !== "pending_verification") {
      return NextResponse.json({ error: "Payment not pending" }, { status: 400 });
    }

    if (action === "reject") {
      await admin.from("payments").update({ status: "rejected", verified_by: user.id, verified_at: new Date().toISOString() }).eq("id", paymentId);
      return NextResponse.json({ ok: true, status: "rejected" });
    }

    const now = new Date();
    const nextEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await admin.from("payments").update({
      status: "paid",
      verified_by: user.id,
      verified_at: now.toISOString()
    }).eq("id", paymentId);

    await admin.from("salons").update({ status: "active" }).eq("id", payment.salon_id);
    await admin.from("subscriptions").upsert({
      salon_id: payment.salon_id,
      status: "active",
      amount_paise: 100000,
      current_period_start: now.toISOString(),
      current_period_end: nextEnd.toISOString()
    }, { onConflict: "salon_id" });

    return NextResponse.json({ ok: true, status: "paid", currentPeriodEnd: nextEnd.toISOString() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 });
  }
}

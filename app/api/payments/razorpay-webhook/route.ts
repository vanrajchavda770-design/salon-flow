import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const expected = crypto.createHmac("sha256",process.env.RAZORPAY_WEBHOOK_SECRET!).update(raw).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(signature),Buffer.from(expected)))
    return NextResponse.json({error:"Invalid signature"},{status:400});

  const event = JSON.parse(raw);
  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id;
    const {data:record} = await supabaseAdmin.from("payments").select("salon_id,amount_paise").eq("provider_order_id",orderId).single();
    if (record) {
      const now = new Date();
      const end = new Date(now); end.setDate(end.getDate()+30);
      await supabaseAdmin.from("payments").update({status:"paid",provider_payment_id:payment.id}).eq("provider_order_id",orderId);
      await supabaseAdmin.from("subscriptions").upsert({
        salon_id:record.salon_id,status:"active",amount_paise:record.amount_paise,
        current_period_start:now.toISOString(),current_period_end:end.toISOString()
      },{onConflict:"salon_id"});
    }
  }
  return NextResponse.json({received:true});
}
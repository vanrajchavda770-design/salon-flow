import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requireUser } from "@/lib/auth";
import { apiError } from "@/lib/http";

export async function POST() {
  try {
    const { membership, supabase } = await requireUser();
    const razorpay = new Razorpay({key_id:process.env.RAZORPAY_KEY_ID!,key_secret:process.env.RAZORPAY_KEY_SECRET!});
    const amount = Number(process.env.MONTHLY_PRICE_PAISE || 100000);
    const order = await razorpay.orders.create({amount,currency:"INR",receipt:`salon_${membership.salon_id}_${Date.now()}`});
    await supabase.from("payments").insert({salon_id:membership.salon_id,provider:"razorpay",provider_order_id:order.id,amount_paise:amount,status:"created"});
    return NextResponse.json({order_id:order.id,amount:order.amount,currency:order.currency,key_id:process.env.RAZORPAY_KEY_ID});
  } catch(e) { return apiError(e); }
}
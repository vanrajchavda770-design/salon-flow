import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendSms, sendWhatsApp } from "@/lib/messaging";

export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return NextResponse.json({error:"Unauthorized"},{status:401});

  // Database function selects only reminders due now, consented customers,
  // active salons, and records already claimed to avoid duplicate sends.
  const { data: jobs, error } = await supabaseAdmin.rpc("claim_due_reminders", { batch_size: 100 });
  if (error) return NextResponse.json({error:error.message},{status:500});

  const results = [];
  for (const job of jobs || []) {
    try {
      if (!job.marketing_consent) throw new Error("CUSTOMER_CONSENT_REQUIRED");
      if (job.channel === "whatsapp") {
        await sendWhatsApp(job.phone, job.template_name, [job.customer_name, job.salon_name, job.offer_text]);
      } else {
        await sendSms(job.phone, job.sms_text);
      }
      await supabaseAdmin.from("reminder_queue").update({status:"sent",sent_at:new Date().toISOString()}).eq("id",job.id);
      results.push({id:job.id,status:"sent"});
    } catch (e) {
      await supabaseAdmin.from("reminder_queue").update({status:"failed",last_error:String(e)}).eq("id",job.id);
      results.push({id:job.id,status:"failed"});
    }
  }
  return NextResponse.json({processed:results.length,results});
}
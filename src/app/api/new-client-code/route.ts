import { NextResponse } from "next/server";
import { newClientDiscount, site } from "@/config/site";
import { stripe } from "@/lib";
import { issueNewClientCode } from "@/new-client";
import { sendEmailDetailed, emailLayout, esc } from "@/email";
import { logActivity } from "@/activity";

// The new-client pop-up posts an email here. New clients get their one-time code emailed;
// the code itself is never shown on the page, so it only reaches a real inbox.
export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  const email = typeof data?.email === "string" ? data.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ ok: false, message: "Enter a valid email." }, { status: 400 });
  }
  if (!newClientDiscount.enabled) return NextResponse.json({ ok: false, message: "This offer has ended." }, { status: 400 });
  if (!stripe) return NextResponse.json({ ok: false, message: "Demo mode: payments aren't connected yet." }, { status: 503 });

  let result;
  try {
    result = await issueNewClientCode(email);
  } catch (e) {
    console.error("New-client code failed", (e as Error)?.message ?? e);
    return NextResponse.json({ ok: false, message: "Something went wrong. Please try again." }, { status: 502 });
  }
  if (!result.ok) {
    return NextResponse.json({
      ok: false,
      message: result.reason === "used"
        ? "This email has already used its new-client code."
        : "This email already has a coaching plan with us, so the new-client offer doesn't apply.",
    }, { status: 409 });
  }

  const pct = newClientDiscount.percent;
  const sent = await sendEmailDetailed(email, `Your ${pct}% off code: ${result.code}`, emailLayout(`Your ${pct}% Off Code`, `<p style="margin:0 0 14px">Here's your new-client code for <strong>${pct}% off your first month</strong> of coaching:</p>
<p style="margin:0 0 14px;text-align:center"><span style="display:inline-block;border:2px dashed #111;border-radius:12px;padding:12px 22px;font-size:24px;font-weight:800;letter-spacing:.12em">${esc(result.code)}</span></p>
<p style="margin:0 0 14px">Pick your plan, then enter the code on the checkout page under <strong>Add promotion code</strong>. It works once, on your first month.</p>
<p><a href="${site.url}/coaching" style="display:inline-block;background:#111111;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">See Coaching Plans</a></p>`));
  if (!sent.ok) {
    console.error("New-client code email failed", sent.error);
    // Shows in /admin → Activity, so the reason (usually Resend setup) is easy to find.
    await logActivity("lead", `New-client code email failed: ${email}`, `Code ${result.code} was made but not emailed. ${sent.error ?? ""}`, { alert: true });
    return NextResponse.json({ ok: false, message: "We couldn't email your code. Please try again." }, { status: 502 });
  }

  await logActivity("lead", `New-client code sent: ${email}`, `${pct}% off first month, one-time code ${result.code}`);
  return NextResponse.json({ ok: true });
}

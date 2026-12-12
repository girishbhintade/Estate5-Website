import { sendEmail, clean, json, escapeHtml } from "../_shared/email.js";

export async function onRequestPost({ request, env }) {
  try {
    const form = await request.formData();
    if (clean(form.get("website"), 200)) return json({ ok: true });
    const name = clean(form.get("Name"), 120);
    const company = clean(form.get("Company"), 160);
    const email = clean(form.get("Email"), 254);
    const phone = clean(form.get("Phone"), 40);
    const enquiry = clean(form.get("Enquiry"), 160);
    const message = clean(form.get("Message"), 4000);
    if (!name || !company || !phone) return json({ error: "Please complete your name, company and phone number." }, 400);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
    const rows = [
      ["Full Name", name], ["Company / Organisation", company], ["Email Address", email || "Not provided"],
      ["Phone Number", phone], ["Enquiry Type", enquiry || "Not selected"], ["Message", message || "Not provided"],
    ];
    const textBody = ["A new developer / landowner enquiry has been submitted through the ESTATE 5 website.", "", ...rows.map(([label, value]) => `${label}: ${value}`)].join("\n");
    const html = `<h2>New Business Enquiry | ESTATE 5</h2><dl>${rows.map(([label, value]) => `<dt><strong>${escapeHtml(label)}</strong></dt><dd>${escapeHtml(value).replace(/\n/g, "<br>")}</dd>`).join("")}</dl>`;
    return await sendEmail(env, { subject: "New Business Enquiry | ESTATE 5", text: textBody, html });
  } catch (error) {
    console.error("Contact form error:", error);
    return json({ error: "Something went wrong while submitting your enquiry. Please try again." }, 500);
  }
}
import { sendEmail, clean, json, escapeHtml } from "../_shared/email.js";

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export async function onRequestPost({ request, env }) {
  try {
    const form = await request.formData();
    if (clean(form.get("website"), 200)) return json({ ok: true });
    const fullName = clean(form.get("full_name"), 120);
    const phone = clean(form.get("phone"), 40);
    const email = clean(form.get("email"), 254);
    const department = clean(form.get("department"), 100);
    const experience = clean(form.get("experience"), 100);
    const monthlySalary = clean(form.get("monthly_salary"), 100);
    const cv = form.get("cv");
    if (!fullName || !phone || !department || !monthlySalary || !cv || typeof cv.arrayBuffer !== "function") {
      return json({ error: "Please complete all required fields and attach your CV." }, 400);
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
    if (cv.size < 1 || cv.size > 5 * 1024 * 1024) return json({ error: "Your CV must be a non-empty file of 5 MB or smaller." }, 400);
    const filename = clean(cv.name, 180);
    const extension = filename.split(".").pop().toLowerCase();
    if (!["pdf", "docx"].includes(extension)) return json({ error: "Please attach your CV as a PDF or DOCX file." }, 400);
    const contentType = extension === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const rows = [
      ["Full Name", fullName], ["Phone Number", phone], ["Email Address", email || "Not provided"],
      ["Department", department], ["Total Experience", experience || "Not provided"],
      ["Monthly Salary", monthlySalary],
    ];
    const html = `<h2>New Career Application | ESTATE 5</h2><dl>${rows.map(([label, value]) => `<dt><strong>${escapeHtml(label)}</strong></dt><dd>${escapeHtml(value)}</dd>`).join("")}</dl><p>The applicant's CV is attached.</p>`;
    const text = ["A new career application has been submitted through the ESTATE 5 website.", "", ...rows.map(([label, value]) => `${label}: ${value}`)].join("\n");
    return await sendEmail(env, {
      subject: "New Career Application | ESTATE 5", text, html,
      attachments: [{ filename, content: toBase64(await cv.arrayBuffer()), content_type: contentType }],
    });
  } catch (error) {
    console.error("Career form error:", error);
    return json({ error: "Something went wrong while submitting your application. Please try again." }, 500);
  }
}
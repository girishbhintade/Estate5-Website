export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
export function clean(value, max = 2000) { return String(value ?? "").trim().slice(0, max); }
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
export async function sendEmail(env, payload) {
  if (!env.RESEND_API_KEY || !env.FROM_EMAIL) {
    return json({ error: "The form service is not configured yet. Please try again later." }, 503);
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.FROM_EMAIL, to: ["girish@estate5.co.in"], ...payload }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Email provider error:", response.status, detail.slice(0, 1000));
    return json({ error: "We could not send your enquiry just now. Please try again later." }, 502);
  }
  return json({ ok: true });
}
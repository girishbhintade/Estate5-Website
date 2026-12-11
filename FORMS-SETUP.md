# ESTATE 5 — secure form delivery

The Contact and Career pages now post to Cloudflare Pages Functions instead of opening a visitor's email application.

## Email delivery
These functions use Resend. Before live email delivery:
1. Create a Resend account and add `estate5.co.in` as a sending domain.
2. Verify the domain by publishing the exact DNS records Resend gives you in Cloudflare DNS.
3. Create a Resend API key.
4. In Cloudflare Dashboard → Workers & Pages → estate5-website → Settings → Variables and Secrets, add:
   - Secret `RESEND_API_KEY` = your Resend API key.
   - Variable `FROM_EMAIL` = a sender address shown as verified in Resend, for example `ESTATE 5 Website <forms@estate5.co.in>`.
5. Redeploy the Pages project after setting the variables.

Do not put the API key in website HTML or commit it to GitHub. Keep existing Google Workspace MX records. Do not replace or delete existing email DNS records; add/adjust only the exact records Resend requests. If Resend asks to change an SPF TXT record at the root, merge the include into the existing SPF record rather than creating a second SPF record.

## Delivery behaviour
- Contact: sends to girish@estate5.co.in with subject `New Business Enquiry | ESTATE 5`.
- Career: sends to girish@estate5.co.in with subject `New Career Application | ESTATE 5` and the applicant's actual PDF/DOCX CV attached.
- Career CV is validated on the server as PDF or DOCX, maximum 5 MB.
- Contact email remains optional. Career email remains optional in the current form.
- Both endpoints return a success message only after Resend accepts the message.

The code change alone does not activate email sending. Domain verification and the Cloudflare secret/variable must be completed first.

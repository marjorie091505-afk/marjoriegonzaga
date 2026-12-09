import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

export async function POST({ request, redirect }) {
    const formData = await request.formData();

    if (formData.get("website")) {
        return redirect("/thanks", 303);
    }

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return redirect("/error", 303);
    }

    try {
        const resend = new Resend(RESEND_API_KEY);
        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeMessage = escapeHtml(message);
        const { error } = await resend.emails.send({
            from: "Website Contact <onboarding@resend.dev>",
            to: [CONTACT_TO_EMAIL],
            replyTo: email,
            subject: "New website contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
            html: `
                <div style="margin:0;padding:36px 16px;background-color:#fff0f5;font-family:Arial,Helvetica,sans-serif;color:#831843;">
                    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;">
                        <tr>
                            <td style="padding:0 0 18px;text-align:center;color:#be185d;font-size:13px;font-weight:bold;letter-spacing:2px;">
                                MARJORIE GONZAGA - PORTFOLIO
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:36px 32px;background-color:#fce7f3;border-radius:28px;box-shadow:12px 12px 28px rgba(190,24,93,0.12);">
                                <p style="margin:0 0 10px;color:#be185d;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">
                                    New contact message
                                </p>
                                <h1 style="margin:0 0 26px;color:#831843;font-size:28px;line-height:1.25;">
                                    A new note has arrived!
                                </h1>
                                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;background-color:#fff0f5;border-radius:18px;">
                                    <tr>
                                        <td style="padding:18px 20px 8px;color:#be185d;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">
                                            From
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:0 20px 18px;color:#831843;font-size:16px;line-height:1.6;">
                                            <strong>${safeName}</strong><br>
                                            <a href="mailto:${safeEmail}" style="color:#be185d;text-decoration:underline;">${safeEmail}</a>
                                        </td>
                                    </tr>
                                </table>
                                <p style="margin:0 0 10px;color:#be185d;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">
                                    Their message
                                </p>
                                <div style="padding:20px;background-color:#ffffff;border-radius:18px;color:#831843;font-size:16px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;">
                                    ${safeMessage}
                                </div>
                                <p style="margin:28px 0 0;text-align:center;">
                                    <a href="mailto:${safeEmail}" style="display:inline-block;padding:14px 26px;border-radius:16px;background-color:#f472b6;color:#ffffff;font-size:15px;font-weight:bold;text-decoration:none;">
                                        Reply to ${safeName}
                                    </a>
                                </p>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:20px 12px 0;text-align:center;color:#9d5475;font-size:12px;line-height:1.6;">
                                Sent from the contact form on Marjorie Gonzaga's portfolio.
                            </td>
                        </tr>
                    </table>
                </div>
            `,
        });

        if (error) {
            console.error(error);
            return redirect("/error", 303);
        }
    } catch (error) {
        console.error("Contact email delivery failed", error);
        return redirect("/error", 303);
    }
    return redirect("/thanks", 303);
}
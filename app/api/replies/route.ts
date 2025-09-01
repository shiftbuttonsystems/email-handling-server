// app/api/replies/route.ts - UPDATED
import { sendEmail } from '@/lib/email/smtp';
import { NextResponse } from 'next/server';
import { formatReplySubject } from '@/lib/utils/email'; // ← ADD THIS IMPORT

export async function POST(request: Request) {
  try {
    const {
      to,
      subject,          // Original subject from the email being replied to
      text,
      html,
      inReplyTo,
      references,
      originalBody,
      originalFrom,
      originalDate,
      originalHtml
    } = await request.json();

    // Input Validation
    if (!inReplyTo) {
      throw new Error("Missing required field: 'inReplyTo'");
    }

    const account = {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
      host: process.env.SMTP_HOST!,
      port: parseInt(process.env.SMTP_PORT!),
    };

    // Build email headers
    const emailHeaders: Record<string, string> = {
      'In-Reply-To': inReplyTo,
      'References': references ? `${references} ${inReplyTo}` : inReplyTo
    };

    // Format the body with quoted text
    let formattedText = text;
    let formattedHtml = html;

    if (originalBody && originalFrom && originalDate) {
      const formattedDate = new Date(originalDate).toLocaleString();
      formattedText = `${text}\n\n---\nOn ${formattedDate}, ${originalFrom} wrote:\n\n${originalBody}`;

      if (html) {
        formattedHtml = `
          <div>${html}</div>
          <br>
          <div style="border-left: 2px solid #ccc; padding-left: 1em; margin-top: 1em; color: #666;">
            <p style="margin: 0; font-size: 0.9em;">
              On ${formattedDate}, ${originalFrom} wrote:
            </p>
            <blockquote style="margin: 0.5em 0; padding: 0; border: none; font-style: italic; color: #555;">
              ${originalHtml || originalBody.replace(/\n/g, '<br>')}
            </blockquote>
          </div>
        `;
      }
    }

    // FIX: Use the utility function to format the subject
    const replySubject = formatReplySubject(subject);

    const response = await sendEmail(account, {
      from: process.env.FROM_EMAIL!,
      to,
      subject: replySubject,  // ← Use the properly formatted subject
      text: formattedText,
      html: formattedHtml,
      headers: emailHeaders,
    });

    return NextResponse.json({
      success: true,
      messageId: response.messageId,
      inReplyTo: inReplyTo,
      subject: replySubject  // ← Return the actual subject used
    });
  } catch (error) {
    console.error('Error in /api/replies:', error);
    return NextResponse.json(
      { error: 'Failed to send reply', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
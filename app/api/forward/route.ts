// app/api/forward/route.ts
import { sendEmail } from '@/lib/email/smtp';
import { 
  formatForwardSubject, 
  formatReplyBody 
} from '@/lib/utils/email';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { 
      to, 
      subject, 
      text, 
      html, 
      originalBody, 
      originalFrom, 
      originalDate 
    } = await request.json();

    const formattedSubject = formatForwardSubject(subject);
    
    const forwardedText = `Forwarded message:
    
From: ${originalFrom}
Date: ${originalDate}
Subject: ${subject}

${originalBody}

---
Forwarded by: ${process.env.FROM_EMAIL}`;

    const account = {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
      host: process.env.SMTP_HOST!,
      port: parseInt(process.env.SMTP_PORT!),
    };

    const response = await sendEmail(account, {
      from: process.env.FROM_EMAIL!,
      to,
      subject: formattedSubject,
      text: forwardedText,
      html: html ? `
        <p>Forwarded message:</p>
        <div style="border-left: 2px solid #ccc; padding-left: 1em; margin: 1em 0;">
          <p><strong>From:</strong> ${originalFrom}</p>
          <p><strong>Date:</strong> ${originalDate}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <div>${html}</div>
        </div>
        <p><em>Forwarded by: ${process.env.FROM_EMAIL}</em></p>
      ` : undefined,
    });

    return NextResponse.json({ 
      success: true, 
      messageId: response.messageId 
    });
  } catch (error) {
    console.error('Error in /api/forward:', error);
    return NextResponse.json(
      {
        error: 'Failed to forward email',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
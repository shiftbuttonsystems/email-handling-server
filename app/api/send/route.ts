// app/api/send/route.ts
import { sendEmail } from '@/lib/email/smtp';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

// Assuming you have a database setup
export async function POST(request: Request) {
  try {
    const { to, subject, text, html, inReplyTo, references } = await request.json();
    
    // Generate a new thread ID if not replying to an existing thread
    const threadId = inReplyTo || uuidv4();
    
    const account = {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
      host: process.env.SMTP_HOST!,
      port: parseInt(process.env.SMTP_PORT!),
    };

    // Build email headers for threading
    const emailHeaders: Record<string, string> = {};
    
    if (inReplyTo) {
      emailHeaders['In-Reply-To'] = inReplyTo;
      emailHeaders['References'] = references ? `${references} ${inReplyTo}` : inReplyTo;
    }

    // Send email with threading headers
    const response = await sendEmail(account, {
      from: process.env.FROM_EMAIL!,
      to,
      subject,
      text,
      html,
      headers: Object.keys(emailHeaders).length > 0 ? emailHeaders : undefined,
    });

    // Save to database (if you have a DB setup)
    // const [newEmail] = await db.insert(emails).values({
    //   threadId,
    //   inReplyTo: inReplyTo || null,
    //   references: references || null,
    //   subject,
    //   body: text,
    //   htmlBody: html,
    //   from: process.env.FROM_EMAIL!,
    //   to,
    //   folder: 'sent',
    //   messageId: response.messageId,
    // }).returning();

    return NextResponse.json({ 
      success: true, 
      messageId: response.messageId,
      threadId,
      inReplyTo,
      // email: newEmail // If using DB
    });
  } catch (error) {
    console.error('Error in /api/send:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
    });
    return NextResponse.json(
      {
        error: 'Failed to send email',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
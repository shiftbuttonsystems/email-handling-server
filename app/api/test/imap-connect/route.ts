// app/api/test/imap-connect/route.ts
import { NextResponse } from 'next/server';
import { fetchEmails } from '@/lib/email/imap';

export async function GET() {
  try {
    const account = {
      user: process.env.IMAP_USER!,
      pass: process.env.IMAP_PASS!,
      host: process.env.IMAP_HOST!,
      port: parseInt(process.env.IMAP_PORT!),
    };

    console.log('Testing IMAP with:', { 
      host: account.host, 
      port: account.port, 
      user: account.user 
    });

    // Test connection by fetching emails
    const emails = await fetchEmails(account);
    
    return NextResponse.json({
      status: 'success',
      message: `IMAP connection successful`,
      emailsCount: emails.length,
      emails: emails.slice(0, 5) // Return first 5 emails
    });
  } catch (error) {
    console.error('IMAP test error:', error);
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'IMAP connection failed',
        error: error instanceof Error ? error.message : String(error),
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
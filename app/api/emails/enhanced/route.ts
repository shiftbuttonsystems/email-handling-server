// app/api/emails/enhanced/route.ts
import { fetchEmailsWithParser } from '@/lib/email/imap-enhanced';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    const account = {
      user: process.env.IMAP_USER!,
      pass: process.env.IMAP_PASS!,
      host: process.env.IMAP_HOST!,
      port: parseInt(process.env.IMAP_PORT!),
    };

    console.log('Fetching enhanced emails with limit:', limit);

    const emails = await fetchEmailsWithParser(account, limit);
    
    return NextResponse.json({
      success: true,
      data: emails,
      total: emails.length,
      limit: limit
    });
  } catch (error) {
    console.error('Enhanced emails error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch enhanced emails', 
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
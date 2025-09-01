// app/api/emails/route.ts
import { fetchEmails } from '@/lib/email/imap';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50); // Max 50 emails
    const page = parseInt(searchParams.get('page') || '1');

    const account = {
      user: process.env.IMAP_USER!,
      pass: process.env.IMAP_PASS!,
      host: process.env.IMAP_HOST!,
      port: parseInt(process.env.IMAP_PORT!),
    };

    const allEmails = await fetchEmails(account, 1000); // Fetch more emails for pagination
    
    // Simple pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedEmails = allEmails.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedEmails,
      pagination: {
        limit,
        page,
        total: allEmails.length,
        totalPages: Math.ceil(allEmails.length / limit),
        hasNext: endIndex < allEmails.length,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error in /api/emails:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch emails',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
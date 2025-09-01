// app/api/test/env/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    environment: {
      SMTP_HOST: process.env.SMTP_HOST || 'NOT_SET',
      SMTP_PORT: process.env.SMTP_PORT || 'NOT_SET',
      SMTP_USER: process.env.SMTP_USER || 'NOT_SET',
      SMTP_PASS: process.env.SMTP_PASS ? 'SET (hidden)' : 'NOT_SET',
      FROM_EMAIL: process.env.FROM_EMAIL || 'NOT_SET',
      NODE_ENV: process.env.NODE_ENV || 'NOT_SET'
    },
    note: 'Check if .env.local is in root directory and server was restarted'
  });
}
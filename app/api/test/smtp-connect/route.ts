// app/api/test/smtp-connect/route.ts
import { NextResponse } from 'next/server';
import net from 'net';

export async function GET() {
  const host = process.env.SMTP_HOST!;
  const port = parseInt(process.env.SMTP_PORT!);

  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port }, () => {
      socket.end();
      resolve(NextResponse.json({ 
        status: 'success', 
        message: `Connected to ${host}:${port}` 
      }));
    });

    socket.on('error', (error) => {
      resolve(NextResponse.json({ 
        status: 'error', 
        message: `Connection failed to ${host}:${port}`,
        error: error.message,
        code: error.code
      }, { status: 500 }));
    });

    socket.setTimeout(5000, () => {
      socket.destroy();
      resolve(NextResponse.json({ 
        status: 'error', 
        message: `Connection timeout to ${host}:${port}`
      }, { status: 500 }));
    });
  });
}
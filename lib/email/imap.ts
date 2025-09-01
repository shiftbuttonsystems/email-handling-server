// lib/email/imap.ts
import Imap from 'imap';
import { simpleParser } from 'mailparser';

export const fetchEmails = (account: {
  user: string;
  pass: string;
  host: string;
  port: number;
}, limit: number = 10): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: account.user,
      password: account.pass,
      host: account.host,
      port: account.port,
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
      connTimeout: 10000,
      authTimeout: 10000,
    });

    const emails: any[] = [];

    imap.once('ready', () => {
      imap.openBox('INBOX', false, (err, box) => {
        if (err) {
          imap.end();
          return reject(err);
        }

        // Fetch the latest emails - GET ALL HEADERS for threading
        const fetch = imap.seq.fetch(`${Math.max(1, box.messages.total - limit + 1)}:${box.messages.total}`, {
          bodies: ['HEADER', 'TEXT'], // ← CHANGED to get ALL headers
          struct: true
        });

        fetch.on('message', (msg) => {
          let headers = '';
          let text = '';

          msg.on('body', (stream, info) => {
            let buffer = '';
            stream.on('data', (chunk) => {
              buffer += chunk.toString('utf8');
            });
            stream.on('end', () => {
              if (info.which === 'HEADER') {
                headers = buffer;
              } else if (info.which === 'TEXT') {
                text = buffer;
              }
            });
          });

          msg.once('end', () => {
            // Parse the basic headers with regex (like before)
            const fromMatch = headers.match(/From: (.+)/i);
            const toMatch = headers.match(/To: (.+)/i);
            const subjectMatch = headers.match(/Subject: (.+)/i);
            const dateMatch = headers.match(/Date: (.+)/i);
            
            // NEW: Parse threading headers
            const messageIdMatch = headers.match(/Message-ID: (.+)/i);
            const referencesMatch = headers.match(/References: (.+)/i);
            const inReplyToMatch = headers.match(/In-Reply-To: (.+)/i);

            emails.push({
              from: fromMatch ? fromMatch[1].trim() : 'Unknown',
              to: toMatch ? toMatch[1].trim() : 'Unknown',
              subject: subjectMatch ? subjectMatch[1].trim() : '(No Subject)',
              date: dateMatch ? dateMatch[1].trim() : new Date().toISOString(),
              text: text.substring(0, 500) + (text.length > 500 ? '...' : ''),
              size: text.length,
              
              // NEW: Add threading headers
              headers: {
                'message-id': messageIdMatch ? messageIdMatch[1].trim() : null,
                'references': referencesMatch ? referencesMatch[1].trim() : null,
                'in-reply-to': inReplyToMatch ? inReplyToMatch[1].trim() : null
              }
            });
          });
        });

        fetch.once('error', (err) => {
          imap.end();
          reject(err);
        });

        fetch.once('end', () => {
          imap.end();
          resolve(emails.reverse());
        });
      });
    });

    imap.once('error', reject);
    imap.connect();
  });
};
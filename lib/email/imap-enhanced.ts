// lib/email/imap-enhanced.ts
import Imap from 'imap';
import { simpleParser } from 'mailparser';

export const fetchEmailsWithParser = async (account: {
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
    });

    const emails: any[] = [];

    imap.once('ready', () => {
      imap.openBox('INBOX', false, (err, box) => {
        if (err) return reject(err);

        const end = box.messages.total;
        const start = Math.max(1, end - limit + 1);
        
        const fetch = imap.seq.fetch(`${start}:${end}`, {
          bodies: [''],
          struct: true
        });

        fetch.on('message', (msg) => {
          let buffer = '';
          
          msg.on('body', (stream) => {
            stream.on('data', (chunk) => {
              buffer += chunk.toString('utf8');
            });
            
            stream.on('end', () => {
              simpleParser(buffer, (err, parsed) => {
                if (!err && parsed) {
                  emails.push({
                    from: parsed.from?.text || 'Unknown',
                    to: parsed.to?.text || 'Unknown',
                    subject: parsed.subject || '(No Subject)',
                    date: parsed.date?.toISOString() || new Date().toISOString(),
                    text: parsed.text || '',
                    html: parsed.html || '',
                    textAsHtml: parsed.textAsHtml || '',
                    hasAttachments: parsed.attachments.length > 0,
                    attachmentCount: parsed.attachments.length,
                    headers: Object.fromEntries(parsed.headers)
                  });
                }
              });
            });
          });
        });

        fetch.once('error', reject);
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
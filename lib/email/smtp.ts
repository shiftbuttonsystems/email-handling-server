// lib/email/smtp.ts
import nodemailer from 'nodemailer';

export const sendEmail = async (
  account: { user: string; pass: string; host: string; port: number },
  mailOptions: { 
    to: string; 
    subject: string; 
    text: string; 
    html?: string;
    headers?: Record<string, string>; // ← Add this line
  }
) => {
  const transporter = nodemailer.createTransport({
    host: account.host,
    port: 465,
    secure: true,
    auth: { 
      user: account.user, 
      pass: account.pass 
    },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 10000,
  });

  await transporter.verify();
  console.log('SSL SMTP connection verified');

  return transporter.sendMail({
    from: `"Your Name" <${account.user}>`,
    ...mailOptions,
  });
};
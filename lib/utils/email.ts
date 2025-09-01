// lib/utils/email.ts - Fixed version
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEmailString(
  userEmail: {
    firstName: string | null;
    lastName: string | null;
    email: string;
  },
  opts: { includeFullEmail: boolean } = { includeFullEmail: false },
) {
  if (userEmail.firstName && userEmail.lastName) {
    return `${userEmail.firstName} ${userEmail.lastName} ${
      opts.includeFullEmail ? `<${userEmail.email}>` : ''
    }`;
  }
  return userEmail.email;
}

export function toTitleCase(str: string) {
  return str.replace(/\w\S*/g, function (txt: string) {
    return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
  });
}

// FIXED: Remove JSX from utility function
export function highlightText(text: string, query: string | undefined): string {
  if (!query) return text;
  return text; // Or implement non-JSX highlighting logic
}

// Email-specific utilities
export const formatReplySubject = (subject: string): string => {
  const subjectTrimmed = subject.trim();
  if (subjectTrimmed.toLowerCase().startsWith('re:')) {
    return subjectTrimmed;
  }
  return `Re: ${subjectTrimmed}`;
};

export const formatForwardSubject = (subject: string): string => {
  const subjectTrimmed = subject.trim();
  if (subjectTrimmed.toLowerCase().startsWith('fwd:')) {
    return subjectTrimmed;
  }
  return `Fwd: ${subjectTrimmed}`;
};

export const formatReplyBody = (
  replyText: string,
  originalBody: string,
  originalFrom: string,
  originalDate: string | Date
): string => {
  const formattedDate = typeof originalDate === 'string' 
    ? originalDate 
    : originalDate.toLocaleString();
  
  return `${replyText}

---
On ${formattedDate}, ${originalFrom} wrote:

${originalBody}`;
};

export const formatHtmlReply = (
  replyHtml: string,
  originalHtml: string,
  originalFrom: string,
  originalDate: string | Date
): string => {
  const formattedDate = typeof originalDate === 'string'
    ? originalDate
    : originalDate.toLocaleString();
  
  return `
<div style="font-family: Arial, sans-serif; line-height: 1.6;">
  ${replyHtml}
  <br>
  <div style="border-left: 2px solid #ccc; padding-left: 1em; margin-top: 1em; color: #666;">
    <p style="margin: 0; font-size: 0.9em;">
      On ${formattedDate}, ${originalFrom} wrote:
    </p>
    <blockquote style="margin: 0.5em 0; padding: 0; border: none; font-style: italic;">
      ${originalHtml}
    </blockquote>
  </div>
</div>`;
};

// Helper to extract email address from "Name <email@example.com>" format
export const extractEmailAddress = (emailString: string): string => {
  const match = emailString.match(/<([^>]+)>/);
  return match ? match[1] : emailString;
};

// Helper to extract name from "Name <email@example.com>" format  
export const extractNameFromEmail = (emailString: string): string => {
  const match = emailString.match(/^([^<]+)</);
  return match ? match[1].trim() : '';
};
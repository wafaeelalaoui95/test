import * as fr from './templates';
import * as en from './templates-en';
import type { EmailLang } from './language';

// Every email a member can receive, in their language:
//   const template = emailTemplates(emailLang(user)).tripMatchSenderEmail({…})
//
// The type makes the two files agree: an email added to templates.ts without
// an English version in templates-en.ts does not compile. Left out: the
// operator's own dispute email (French) and the shared layout.
export type MemberEmails = Omit<
  typeof fr,
  'disputeOpenedAdminEmail' | 'BRAND' | 'wrapHtml' | 'escapeHtml'
>;

export function emailTemplates(lang: EmailLang): MemberEmails {
  return lang === 'fr' ? fr : en;
}

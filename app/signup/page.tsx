'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { getBrowserClient } from '@/lib/supabase/client';
import { withTimeout } from '@/lib/supabase/timeout';
import { useI18n } from '@/lib/i18n/context';
import { userMessage } from '@/lib/user-error';
import { formatName } from '@/lib/utils';
import { readUtm } from '@/lib/utm';
import { reportConversion } from '@/lib/meta/client';

// Where to go once signed up (?next=/concours). Internal paths only.
function nextPath(): string {
  const next = new URLSearchParams(window.location.search).get('next') ?? '';
  return /^\/[a-z0-9-][a-z0-9/-]*$/i.test(next) ? next : '/me';
}

export default function SignupPage() {
  const router = useRouter();
  const { t, locale } = useI18n();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = getBrowserClient();
      const { data, error } = await withTimeout(
        supabase.auth.signUp({
          email,
          password,
          options: {
            // Title-cased before it leaves: this value becomes the profile's
            // name AND is what Supabase substitutes into the confirmation
            // email, so "yassine" typed in a hurry would greet them as
            // "yassine" in the first message they ever get from Jibly.
            // signup_source: the campaign link they arrived by, if any
            // (lib/utm.ts) — what the admin's "Campagnes" section counts.
            // ui_locale: the language of their emails (lib/email/language.ts).
            // signup_context: 'giveaway' when they came from /concours, for the
            // Meta conversion (lib/meta). Nothing on screen changes.
            data: {
              full_name: formatName(fullName),
              signup_source: readUtm(),
              signup_context: nextPath() === '/concours' ? 'giveaway' : 'regular',
              ui_locale: locale,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${nextPath()}`,
          },
        }),
        12000,
        'Sign up'
      );
      if (error) throw error;

      // ALREADY REGISTERED. Supabase does not say so — telling an anonymous
      // caller which addresses exist would let anyone enumerate the user base
      // — so it returns a success-shaped response with an obfuscated user, no
      // new account, and NO EMAIL SENT. An empty `identities` array is the
      // documented tell.
      //
      // Without this check the page said "check your inbox" to someone who
      // already had an account, and they waited for a message nobody had
      // written. That is how a returning user is lost in silence.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        setAlreadyRegistered(true);
        return;
      }

      if (data.session) {
        // Auto-confirmed (email confirmation disabled in Supabase settings).
        // Otherwise the registration completes in /auth/callback.
        reportConversion('CompleteRegistration');
        router.push(nextPath());
        router.refresh();
      } else {
        // Confirmation email required
        setNeedsConfirmation(true);
      }
    } catch (err: any) {
      setError(userMessage(t, err, t.auth_error_generic));
    } finally {
      setLoading(false);
    }
  }

  if (alreadyRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-full bg-lavender-100 mx-auto flex items-center justify-center mb-7">
            <ArrowRight className="rtl:-scale-x-100 w-7 h-7 text-lavender-700" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-extrabold text-ink-600 mb-3 tracking-[-0.025em]">
            {t.signup_already_title}
          </h1>
          <p className="text-[16px] text-ink-400 leading-relaxed mb-8">
            {t.signup_already_text}{' '}
            <span className="font-semibold text-ink-600">{email}</span>
          </p>
          <Link href="/login">
            <Button fullWidth>
              {t.login_submit}
              <ArrowRight className="rtl:-scale-x-100 w-4 h-4" />
            </Button>
          </Link>
          <p className="mt-4 text-[13px] text-ink-400">
            {t.signup_forgot_hint}
          </p>
        </div>
      </div>
    );
  }

  if (needsConfirmation) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-full bg-mint-500 mx-auto flex items-center justify-center mb-7">
            <Check className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-extrabold text-ink-600 mb-3 tracking-[-0.025em]">
            {t.auth_check_email_title}
          </h1>
          <p className="text-[16px] text-ink-400 leading-relaxed">
            {t.auth_check_email_text} <span className="font-semibold text-ink-600">{email}</span>
          </p>
          {/* Said out loud because most people who write to support about a
              missing confirmation find it in spam. Cheaper here than in a
              reply. */}
          <p className="mt-5 text-[14px] text-ink-400 leading-relaxed">
            {t.signup_spam_hint}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-16">
      <div className="max-w-md w-full">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-600 tracking-[-0.03em] mb-3">
            {t.auth_signup_title}
          </h1>
          <p className="text-[16px] text-ink-400">{t.auth_signup_subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            label={t.auth_full_name}
            placeholder={t.signup_name_placeholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            minLength={2}
          />
          <Input
            type="email"
            label={t.auth_email}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            label={t.auth_password}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            hint={t.auth_password_hint}
          />

          {error && (
            <div className="rounded-xl bg-blush-50 px-4 py-3 text-[14px] text-blush-500">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth disabled={loading || !email || !password || !fullName}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {t.auth_signup_btn}
          </Button>
        </form>

        <p className="mt-8 text-center text-[14px] text-ink-400">
          {t.auth_has_account}{' '}
          <Link href="/login" className="font-semibold text-ink-600 hover:text-lavender-700">
            {t.auth_login_link}
            <ArrowRight className="rtl:-scale-x-100 w-3 h-3 inline ms-1" />
          </Link>
        </p>
      </div>
    </div>
  );
}

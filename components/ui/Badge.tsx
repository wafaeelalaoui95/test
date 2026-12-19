'use client';

import { cn } from '@/lib/utils';
import { ShieldCheck, BadgeCheck } from 'lucide-react';
import type { VerificationLevel } from '@/lib/types';
import { useI18n } from '@/lib/i18n/context';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'lavender' | 'butter' | 'sky' | 'mint' | 'blush' | 'ink' | 'subtle';
  className?: string;
  icon?: React.ReactNode;
}

const variants = {
  lavender: 'bg-lavender-50 text-lavender-700',
  butter:   'bg-butter-50 text-butter-600',
  sky:      'bg-sky-50 text-sky-500',
  mint:     'bg-mint-50 text-mint-500',
  blush:    'bg-blush-50 text-blush-500',
  ink:      'bg-ink-50 text-ink-500',
  subtle:   'bg-transparent text-ink-400',
};

export function Badge({ children, variant = 'subtle', className, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium',
        variants[variant],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function VerificationBadge({ level }: { level: VerificationLevel }) {
  const { t } = useI18n();
  switch (level) {
    case 'trusted':
      return (
        <Badge variant="mint" icon={<BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.5} />}>
          {t.verif_trusted}
        </Badge>
      );
    case 'id_verified':
      return (
        <Badge variant="lavender" icon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} />}>
          {t.verif_id}
        </Badge>
      );
    // 'email' is the baseline every account has, so it carries no trust signal
    // worth showing — render nothing rather than a weak "Email confirmed"
    // badge. Same for any unknown/none level.
    default:
      return null;
  }
}

/**
 * Badge for a TRAVELLER, seen by a sender. A traveller only has to verify
 * their identity when they accept a first parcel, so a new one shows no
 * verified badge yet. Instead of nothing, tell the sender what is guaranteed:
 * the database refuses to confirm a booking whose traveller has no verified
 * identity (booking_intents_accept_requires_identity trigger).
 */
export function TravellerVerificationBadge({ level }: { level: VerificationLevel | null | undefined }) {
  const { t } = useI18n();
  if (level === 'trusted' || level === 'id_verified') {
    return <VerificationBadge level={level} />;
  }
  return (
    <span title={t.verif_pending_hint}>
      <Badge variant="ink" icon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />}>
        {t.verif_pending}
      </Badge>
    </span>
  );
}

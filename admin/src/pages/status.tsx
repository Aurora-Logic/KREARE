import type { ReactNode } from 'react';
import { BriefcaseIcon, CheckCircleIcon, ChatCircleIcon, EyeSlashIcon, SparkleIcon, TrophyIcon } from '@phosphor-icons/react';
import type { EnquiryStatus } from '@/api/types';
import { Badge, type Tone } from '@/ui/components/shared/tone-badge';

// States as badges, defined once and used by every screen that shows them.
// Never colour alone: each carries its word and an icon. Done is drawn
// quiet; what needs a person gets the colour.

export const ENQUIRY_STATUS: Record<EnquiryStatus, string> = { new: 'New', contacted: 'Contacted', in_progress: 'In progress', won: 'Won', closed: 'Closed' };

const TONE: Record<EnquiryStatus, { tone: Tone; icon?: ReactNode }> = {
  new: { tone: 'accent', icon: <SparkleIcon weight="fill" /> },
  contacted: { tone: 'info', icon: <ChatCircleIcon weight="fill" /> },
  in_progress: { tone: 'info', icon: <ChatCircleIcon weight="fill" /> },
  won: { tone: 'quiet', icon: <TrophyIcon weight="fill" /> },
  closed: { tone: 'muted', icon: <CheckCircleIcon /> },
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  // A status this build has never heard of is shown as it came, quietly, rather than crashing the row.
  const known = TONE[status] as { tone: Tone; icon?: ReactNode } | undefined;
  return (
    <Badge tone={known?.tone ?? 'muted'} icon={known?.icon}>
      {ENQUIRY_STATUS[status] ?? String(status)}
    </Badge>
  );
}

/** Shown is the normal state, so it is quiet; hidden is what someone should notice. */
export function VisibleBadge({ visible }: { visible: boolean }) {
  return visible ? (
    <Badge tone="quiet">Shown</Badge>
  ) : (
    <Badge tone="warning" icon={<EyeSlashIcon weight="fill" />}>
      Hidden
    </Badge>
  );
}

/** An application, with the role it is for. Information, not a call to act, so it is blue. */
export function KindBadge({ role }: { role: string | null }) {
  return (
    <Badge tone="info" icon={<BriefcaseIcon weight="fill" />}>
      {role ?? 'Application'}
    </Badge>
  );
}

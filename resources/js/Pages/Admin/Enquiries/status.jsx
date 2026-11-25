import { Badge } from '@/components/ui/badge';

// New is what needs a person, so it is the filled badge; the rest are quiet.
export function StatusBadge({ status, statuses }) {
    return <Badge variant={status === 'new' ? 'default' : status === 'closed' ? 'secondary' : 'outline'}>{statuses[status] ?? status}</Badge>;
}

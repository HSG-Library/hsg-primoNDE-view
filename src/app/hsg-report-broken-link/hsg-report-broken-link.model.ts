import { PnxDoc } from '../models/hsg.models';

// Payload of a broken link report. The field names must stay as they are:
// the Power Automate flow (see hsg-report-broken-link.config.ts) expects exactly this shape (same as the old view).
export interface BrokenLinkReport {
  reportDate: string;
  title: string;
  creator: string;
  creationdate: string;
  type: string;
  mmsId: string;
  identifier: string;
  onCampus: boolean;
  userAgent: string;
  url: string;
  comment: string;
}

export function buildReport(
  record: PnxDoc | null,
  onCampus: boolean,
): BrokenLinkReport {
  const display = record?.pnx?.display ?? {};
  const now = new Date();
  return {
    reportDate: `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,
    title: display.title?.[0] ?? '',
    creator: (display.creator ?? []).join(', '),
    creationdate: display.creationdate?.[0] ?? '',
    type: display.type?.[0] ?? '',
    mmsId: record?.pnx?.control?.recordid?.[0] ?? '',
    identifier: getIdentifier(display.identifier),
    onCampus,
    userAgent: navigator.userAgent,
    url: window.location.href,
    comment: '',
  };
}

// only ISBN/ISSN identifiers, e.g. "ISBN: 9783658431662, EISBN: 9783658431679"
function getIdentifier(identifiers: string[] | undefined): string {
  return (identifiers ?? [])
    .filter((identifier) => /^E?IS[BS]N:/.test(identifier))
    .join(', ');
}

// the flow has no separate contact field, the contact email is appended to the comment (as in the old view)
export function buildComment(comment: string, contact: string): string {
  return [comment.trim(), contact.trim()].filter(Boolean).join(' ');
}

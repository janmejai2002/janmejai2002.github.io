/**
 * Derived view over `agent-tracker.ts` kept solely for `src/data/share.ts`
 * (which builds the `/og/page/tracker.png` card). Single source of truth lives
 * in `src/data/agent-tracker.ts`.
 */
import { CLAIMS as TRACKER_CLAIMS } from './agent-tracker';

export const CLAIMS = TRACKER_CLAIMS.filter(
  (c): c is typeof c & { seam: number; subject: string; mend: string } =>
    typeof c.seam === 'number' && typeof c.subject === 'string' && typeof c.mend === 'string'
).map((c) => ({
  slug: c.article,
  subject: c.subject,
  claim: c.teaserClaim ?? c.claim,
  mend: c.mend,
  seam: c.seam,
}));

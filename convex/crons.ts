import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Daily Morning Routine check at 00:00 UTC (08:00 Asia/Singapore).
// Weekly Sunday analytics/winner ranking is intentionally deferred to docs/backlog.md.
crons.daily(
  "cutroom morning routine",
  { hourUTC: 0, minuteUTC: 0 },
  internal.notifications.recordScheduledMorningTick,
);

export default crons;

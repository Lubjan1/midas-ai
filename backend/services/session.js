/**
 * Kill-zone / session detection for XAUUSD trading.
 *
 * Kill zones (UTC):
 *   London open:  08:00 – 10:00
 *   NY open:      13:00 – 15:00
 *   London close: 15:00 – 17:00
 *   Asia:         00:00 – 03:00 (low priority for gold)
 */

const KILL_ZONES = [
  { name: "London Open",  start: 8,  end: 10 },
  { name: "NY Open",      start: 13, end: 15 },
  { name: "London Close",  start: 15, end: 17 },
];

const SESSIONS = [
  { name: "Sydney",  start: 21, end: 0  },
  { name: "Tokyo",   start: 0,  end: 3  },
  { name: "London",  start: 7,  end: 16 },
  { name: "New York", start: 12, end: 21 },
];

/**
 * Detect the current trading session and whether we're in a kill zone.
 *
 * @param {string} timezone  IANA timezone string (e.g. "Europe/Tirane")
 * @returns {{ session: string, killZone: string | null, utcHour: number }}
 */
function detectSession(timezone) {
  const now = new Date();
  const utcHour = now.getUTCHours();
  const utcMinute = now.getUTCMinutes();
  const hourDecimal = utcHour + utcMinute / 60;

  // Detect kill zone
  let killZone = null;
  for (const kz of KILL_ZONES) {
    if (hourDecimal >= kz.start && hourDecimal < kz.end) {
      killZone = kz.name;
      break;
    }
  }

  // Detect session (can be overlapping — pick the most relevant for gold)
  let session = "Off-hours";
  for (const s of SESSIONS) {
    if (s.start < s.end) {
      if (utcHour >= s.start && utcHour < s.end) {
        session = s.name;
      }
    } else {
      // Wraps around midnight (Sydney)
      if (utcHour >= s.start || utcHour < s.end) {
        session = s.name;
      }
    }
  }

  // For overlapping London/NY, label it
  if (utcHour >= 12 && utcHour < 16) {
    session = "London/NY Overlap";
  }

  // Format the user's local time
  const localTime = now.toLocaleTimeString("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return {
    session,
    killZone,
    utcHour,
    localTime,
    description: killZone
      ? `${session} session — ${killZone} kill zone active`
      : `${session} session — no kill zone active`,
  };
}

module.exports = { detectSession };

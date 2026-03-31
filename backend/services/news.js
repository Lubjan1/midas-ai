const Parser = require("rss-parser");

const parser = new Parser({
  customFields: {
    item: ["forex_impact", "forex_country", "forex_date"],
  },
});

const FOREX_FACTORY_RSS = "https://nfs.faireconomy.media/ff_calendar_thisweek.xml";

// Cache news for 15 minutes
let cache = { data: null, fetchedAt: 0 };
const CACHE_TTL = 15 * 60 * 1000;

/**
 * Fetch upcoming high-impact news from Forex Factory RSS feed.
 * Filters for USD events (most relevant to XAUUSD).
 *
 * @returns {Promise<Array<{ title: string, impact: string, time: string, currency: string }>>}
 */
async function getUpcomingNews() {
  const now = Date.now();

  // Return cached if fresh
  if (cache.data && now - cache.fetchedAt < CACHE_TTL) {
    return filterUpcoming(cache.data);
  }

  try {
    const feed = await parser.parseURL(FOREX_FACTORY_RSS);

    const events = feed.items.map((item) => ({
      title:    item.title || "Unknown Event",
      impact:   item.forex_impact || "Low",
      time:     item.forex_date || item.pubDate || "",
      currency: item.forex_country || "",
    }));

    cache = { data: events, fetchedAt: now };
    return filterUpcoming(events);
  } catch (err) {
    console.warn("[news] Failed to fetch Forex Factory feed:", err.message);
    // Return cached data even if stale, or empty array
    return cache.data ? filterUpcoming(cache.data) : [];
  }
}

/**
 * Filter events to only show USD high/medium impact within ±4 hours of now.
 */
function filterUpcoming(events) {
  const now = new Date();
  const fourHoursMs = 4 * 60 * 60 * 1000;

  return events.filter((ev) => {
    // Only USD events (most relevant to gold)
    const isUSD = ev.currency.toUpperCase().includes("USD");
    if (!isUSD) return false;

    // Only high or medium impact
    const impact = ev.impact.toLowerCase();
    if (impact !== "high" && impact !== "medium") return false;

    // Within ±4 hours
    const eventTime = new Date(ev.time);
    if (isNaN(eventTime.getTime())) return true; // Include if time can't be parsed
    const diff = Math.abs(eventTime.getTime() - now.getTime());
    return diff <= fourHoursMs;
  });
}

module.exports = { getUpcomingNews };

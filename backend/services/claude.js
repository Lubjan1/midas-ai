const Anthropic = require("@anthropic-ai/sdk");
const { buildSystemPrompt } = require("../lib/prompt");

const client = new Anthropic();

/**
 * Send 1-3 chart images to Claude Vision and get a trading signal back.
 *
 * @param {object} images  Base64-encoded images (tf4h, tf30m, tf15m — any subset)
 * @param {{ session: string, news: Array, timezone: string }} context
 * @returns {Promise<object>} Parsed JSON signal
 */
async function analyzeWithClaude(images, context) {
  const timeframes = [];
  if (images.tf4h)  timeframes.push({ key: "4H TIMEFRAME", data: images.tf4h });
  if (images.tf30m) timeframes.push({ key: "30M TIMEFRAME", data: images.tf30m });
  if (images.tf15m) timeframes.push({ key: "15M TIMEFRAME", data: images.tf15m });

  const provided = timeframes.map((t) => t.key.split(" ")[0]).join(", ");
  const missing = [];
  if (!images.tf4h)  missing.push("4H");
  if (!images.tf30m) missing.push("30M");
  if (!images.tf15m) missing.push("15M");

  const userContent = [
    {
      type: "text",
      text: `Current session: ${context.session}
Timezone: ${context.timezone}
Current time (UTC): ${new Date().toISOString()}

Charts provided: ${provided}
${missing.length > 0 ? `Missing timeframes: ${missing.join(", ")} — analyze with available data, note reduced confidence.` : "All 3 timeframes provided."}

Upcoming news (next 4 hours):
${context.news.length > 0
        ? context.news.map((n) => `- [${n.impact}] ${n.title} at ${n.time}`).join("\n")
        : "- No high-impact news scheduled"
      }

Analyze the provided XAUUSD chart(s) and return your JSON signal.`,
    },
  ];

  // Add each chart image
  for (const tf of timeframes) {
    userContent.push({ type: "text", text: `${tf.key}:` });
    userContent.push({
      type: "image",
      source: {
        type: "base64",
        media_type: getMediaType(tf.data),
        data: stripDataPrefix(tf.data),
      },
    });
  }

  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 2048,
    system: buildSystemPrompt(),
    messages: [{ role: "user", content: userContent }],
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  const parsed = JSON.parse(text);
  return parsed;
}

function stripDataPrefix(b64) {
  const idx = b64.indexOf(",");
  return idx !== -1 ? b64.slice(idx + 1) : b64;
}

function getMediaType(b64) {
  if (b64.startsWith("data:image/jpeg")) return "image/jpeg";
  if (b64.startsWith("data:image/webp")) return "image/webp";
  if (b64.startsWith("data:image/gif"))  return "image/gif";
  return "image/png";
}

module.exports = { analyzeWithClaude };

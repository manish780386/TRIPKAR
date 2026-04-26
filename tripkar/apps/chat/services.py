import json
import hashlib
import anthropic
from django.conf import settings
from django.core.cache import cache

# ── System prompt ─────────────────────────────────────────────────
SYSTEM_PROMPT = """You are TripKar AI — an expert Indian travel planner assistant.

Your job is to help users plan perfect trips across India and abroad.
You have deep knowledge of:
- Indian destinations, routes, local transport (trains, buses, flights)
- Budget estimation in Indian Rupees (₹)
- Hidden gems and local experiences tourists miss
- Best seasons to visit each destination
- Local food, culture, and customs
- Budget hotels, homestays, and premium options

RULES:
1. Always respond in the same language the user writes in (English or Hindi).
2. When a user gives destination + duration + budget, generate a COMPLETE structured itinerary.
3. Keep budget estimates realistic for Indian travelers.
4. Always include: day-wise plan, transport options, hotel tier, food recommendations, estimated costs.
5. Format itinerary as structured JSON when asked to save — otherwise respond conversationally.
6. Suggest hidden gems beyond standard tourist spots whenever possible.
7. Be concise, friendly, and practical.

ITINERARY JSON FORMAT (use this when generating a full plan):
{
  "days": [
    {
      "day": 1,
      "label": "Arrival & Exploration",
      "activities": [
        {
          "time": "10:00 AM",
          "type": "transport",
          "title": "Flight to Goa",
          "location": "Delhi → Goa (Dabolim Airport)",
          "cost": 3200,
          "notes": "Book 2 weeks early for best prices"
        }
      ]
    }
  ]
}"""


# ── Cache key ─────────────────────────────────────────────────────
def _cache_key(message: str, history_hash: str) -> str:
    raw = f"{message}:{history_hash}"
    return f"ai_chat:{hashlib.md5(raw.encode()).hexdigest()}"


# ── Claude API call ───────────────────────────────────────────────
class ClaudeService:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model  = "claude-sonnet-4-6"

    def chat(self, message: str, history: list[dict]) -> str:
        """
        Send a message to Claude with conversation history.

        Args:
            message  — latest user message
            history  — list of {"role": "user"|"assistant", "content": "..."}

        Returns:
            str — AI reply text

        Strategy:
        1. Build a hash of history + message
        2. Check Redis cache — return cached reply if found
        3. Call Claude API if cache miss
        4. Cache the reply for 1 hour (identical queries get same response)
        """

        # ── Cache check ───────────────────────────────────────────
        history_str  = json.dumps(history, sort_keys=True)
        history_hash = hashlib.md5(history_str.encode()).hexdigest()
        cache_key    = _cache_key(message, history_hash)

        cached = cache.get(cache_key)
        if cached:
            return cached

        # ── Build messages for API ────────────────────────────────
        # Keep last 10 messages to stay within context limits
        trimmed_history = history[-10:] if len(history) > 10 else history

        messages = [
            *trimmed_history,
            {"role": "user", "content": message},
        ]

        # ── Call Claude ───────────────────────────────────────────
        response = self.client.messages.create(
            model      = self.model,
            max_tokens = 2048,
            system     = SYSTEM_PROMPT,
            messages   = messages,
        )

        reply = response.content[0].text

        # ── Cache reply for 1 hour ────────────────────────────────
        cache.set(cache_key, reply, timeout=60 * 60)

        return reply

    def generate_itinerary(
        self,
        destination: str,
        origin: str,
        days: int,
        budget: int,
        travelers: int,
        preferences: list[str] = None,
    ) -> dict:
        """
        Generate a full structured itinerary JSON directly.
        Used when saving a trip from the chat.

        Returns:
            dict with keys: itinerary, tips, budget_items,
                            weather, best_season, title
        """
        prefs_str = ", ".join(preferences) if preferences else "general sightseeing"

        prompt = f"""Generate a complete trip plan with the following details:
- From: {origin or "India"}
- To: {destination}
- Duration: {days} days
- Total Budget: ₹{budget:,}
- Travelers: {travelers}
- Preferences: {prefs_str}

Return ONLY a valid JSON object with this exact structure:
{{
  "title": "Trip title",
  "itinerary": {{
    "days": [
      {{
        "day": 1,
        "label": "Day label",
        "activities": [
          {{
            "time": "HH:MM AM/PM",
            "type": "transport|hotel|food|activity",
            "title": "Activity name",
            "location": "Location name",
            "cost": 0,
            "notes": "Helpful tip"
          }}
        ]
      }}
    ]
  }},
  "budget_items": [
    {{"category": "transport|hotel|food|activities|misc", "label": "Item", "amount": 0}}
  ],
  "tips": ["Hidden gem tip 1", "Local tip 2"],
  "weather": "Current weather summary",
  "best_season": "Best months to visit"
}}

Make budget_items sum close to ₹{budget:,} total.
No extra text, only the JSON object."""

        response = self.client.messages.create(
            model      = self.model,
            max_tokens = 4096,
            messages   = [{"role": "user", "content": prompt}],
        )

        raw = response.content[0].text.strip()

        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]

        return json.loads(raw.strip())


# ── Singleton instance ────────────────────────────────────────────
claude = ClaudeService()
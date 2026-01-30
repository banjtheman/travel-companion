# OpenClaw Travel Companion 🤖✈️

**AI Travel Assistant with real-time browser integrations**

## Features

- 🗺️ **Smart Trip Planning** - Natural language trip requests
- 🔍 **Real-Time Search** - Browse Expedia, Instagram, Google Maps directly
- 📅 **Itinerary Management** - Day-by-day planning with drag-and-drop
- 💬 **SMS Notifications** - Get trip updates via text
- 🌤️ **Weather Integration** - Real-time destination forecasts

## Quick Start

```bash
# Install OpenClaw if needed
npm install -g openclaw

# Clone and setup
git clone https://github.com/yourusername/travel-companion.git
cd travel-companion

# Install dependencies
npm install

# Run the skill
claw skill run travel-companion
```

## Usage

```
Plan a trip: "Plan a 3-day Tokyo trip under $1500"
Check weather: "What's the weather in Paris next week?"
Find hotels: "Find hotels in Barcelona near the beach"
Explore spots: "Show me popular Instagram spots in Bali"
```

## Architecture

```
travel-companion/
├── src/
│   ├── index.ts          # Skill entry point
│   ├── planner.ts        # Trip planning logic
│   ├── integrations/     # Browser-based integrations
│   │   ├── expedia.ts
│   │   ├── instagram.ts
│   │   └── maps.ts
│   ├── ui/               # UI handlers
│   └── utils/
├── SKILL.md
├── skill.json
└── package.json
```

## Integrations

| Service | How It Works |
|---------|-------------|
| Expedia | Browser navigation & scraping |
| Instagram | Location/profile browsing |
| Google Maps | Place search & directions |
| Brave Search | Web search for travel info |
| Weather | Real-time forecasts |

## Contributing

PRs welcome! Built for the OpenClaw ecosystem.

---

*Built at [Hackathon Name] 2025 🏆*

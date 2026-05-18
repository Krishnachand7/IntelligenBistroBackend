# 🍽️ The Intelligent Bistro

A high-fidelity mobile restaurant ordering app powered by Groq AI (Llama 3.3 70B). Browse the menu and place your entire order through natural conversation.

## Stack

| Layer | Tech |
|-------|------|
| Mobile | React Native (Expo SDK 54) |
| Styling | NativeWind v4 (Tailwind CSS) + StyleSheet |
| State | Zustand v5 |
| Navigation | Expo Router v6 |
| Backend | Node.js + Express |
| AI Framework | LangChain (`@langchain/groq`) |
| AI Model | Llama 3.3 70B via Groq (free tier) |

---

## Prerequisites

- [Node.js 18+](https://nodejs.org/)
- A free **Groq API key** → [console.groq.com](https://console.groq.com) — sign up, go to API Keys, create a key
- **Expo Go** app on your phone (iOS/Android) — scan QR to preview instantly

---

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Create your `.env` file:
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
PORT=3001
```

## Running

Open **two terminals** and keep both running simultaneously.

### Terminal 1 — Backend
```bash
cd backend
npm run dev
```
You should see: `🍽️  Intelligent Bistro API running on http://localhost:3001`

### Terminal 2 — Frontend
```bash
cd frontend
npx expo start --clear
```

Scan the QR code with **Expo Go** on your phone, or press:
- `a` — Android emulator
- `i` — iOS simulator
- `w` — web browser

---

## Features

### 🍽️ Menu Tab
- 24 menu items across 5 categories: Starters, Mains, Sides, Desserts, Drinks
- Fixed 64px header, category filter pills with icons
- Tap **+** to add any item to cart — button shows live quantity
- Animated press feedback on each card
- Pull-to-refresh

### ✨ AI Chat Tab (Bistro AI)
- Natural language ordering — *"Add two spicy chicken sandwiches and a water"*
- AI returns structured JSON cart actions applied instantly to your cart
- Conversation-aware — current cart state is sent with every request
- Suggestion chips on first load to get started quickly
- Powered by **Llama 3.3 70B on Groq** via LangChain

### 🛒 Cart Tab
- Live cart with +/− quantity controls (tap 🗑 to remove)
- Subtotal + 8.875% tax calculation
- Summary card pinned above tab bar
- One-tap "Place Order" with confirmation

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/menu` | Full menu JSON (24 items) |
| GET | `/api/menu/categories` | Category list |
| POST | `/api/chat` | AI chat — body: `{ messages, cart }` |

### Chat API example

**Request:**
```json
POST /api/chat
{
  "messages": [
    { "role": "user", "content": "Add two spicy chicken sandwiches and a water" }
  ],
  "cart": []
}
```

**Response:**
```json
{
  "success": true,
  "message": "Perfect! I've added 2 Spicy Chicken Sandwiches and 1 Still Water to your cart! 🎉",
  "actions": [
    { "type": "ADD_ITEM", "itemId": "chicken-sandwich", "itemName": "Spicy Chicken Sandwich", "price": 16.99, "quantity": 2 },
    { "type": "ADD_ITEM", "itemId": "water", "itemName": "Still Water", "price": 2.99, "quantity": 1 }
  ]
}
```

### Supported cart action types

| Action | Fields |
|--------|--------|
| `ADD_ITEM` | `itemId`, `itemName`, `price`, `quantity` |
| `REMOVE_ITEM` | `itemId` |
| `UPDATE_QUANTITY` | `itemId`, `quantity` |
| `CLEAR_CART` | _(no extra fields)_ |

---

## Color Theme

| Role | Color |
|------|-------|
| Background | `#080e1c` dark navy |
| Card | `#0d1526` |
| Border | `#1a2d4f` |
| Primary (blue) | `#3b82f6` — buttons, active states, tab bar |
| Secondary (orange) | `#f97316` — prices, totals, cart badge |
| Text | `#e2e8f0` cream white |
| Muted text | `#64748b` slate |

---

## Project Structure

```
intelligent-bistro/
├── backend/
│   ├── data/menu.js            # 24-item menu (5 categories)
│   ├── src/
│   │   ├── server.js           # Express app entry point
│   │   └── routes/chat.js      # LangChain + Groq AI route
│   ├── .env                    # GROQ_API_KEY, PORT
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── _layout.tsx         # Root layout + SafeAreaProvider
    │   └── (tabs)/
    │       ├── _layout.tsx     # Tab bar with live cart badge
    │       ├── index.tsx       # Menu screen (fixed header + category pills)
    │       ├── chat.tsx        # AI chat screen
    │       └── cart.tsx        # Cart + pinned summary card
    ├── components/
    │   ├── MenuItemCard.tsx    # Animated card with tag chips
    │   ├── CartItemRow.tsx     # Cart row with qty controls
    │   └── ChatBubble.tsx      # Chat message bubble (user / AI)
    ├── store/
    │   ├── cartStore.ts        # Zustand cart (add/remove/update/applyActions)
    │   └── menuStore.ts        # Zustand menu (fetch + cache)
    ├── types/index.ts          # MenuItem, CartItem, ChatMessage, CartAction
    ├── constants/api.ts        # API_BASE_URL (set your LAN IP here)
    ├── tailwind.config.js      # Custom bistro color tokens
    ├── metro.config.js         # NativeWind metro integration
    └── babel.config.js         # NativeWind babel preset
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Menu shows empty / spinner forever | Make sure backend is running on port 3001 and `LOCAL_IP` in `constants/api.ts` matches your machine's LAN IP |
| `ERESOLVE` on `npm install` | Use `npm install --legacy-peer-deps` |
| `react-native-worklets/plugin` error | Run `npm install react-native-worklets --legacy-peer-deps` in the frontend folder |
| Groq API error | Check your `GROQ_API_KEY` in `backend/.env` — get a free key at console.groq.com |
| Content hidden behind tab bar | The tab bar is `position: absolute`; all screens use `useSafeAreaInsets` to add correct bottom padding |

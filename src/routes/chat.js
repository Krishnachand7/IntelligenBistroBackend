const express = require("express");
const { ChatGroq } = require("@langchain/groq");
const { SystemMessage, HumanMessage, AIMessage } = require("@langchain/core/messages");
const menuData = require("../../data/menu");

const router = express.Router();

const model = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  apiKey: process.env.GROQ_API_KEY,
  maxTokens: 1024,
  temperature: 0.3,
});

const SYSTEM_PROMPT = `You are Bistro, a friendly and knowledgeable AI assistant for "The Intelligent Bistro" restaurant. Your role is to help guests browse the menu and manage their orders through natural conversation.

Here is the complete menu (JSON):
${JSON.stringify(menuData, null, 2)}

Your capabilities:
1. Answer questions about menu items (ingredients, dietary info, recommendations)
2. Add items to the customer's cart
3. Remove items from the cart
4. Update item quantities
5. Clear the entire cart
6. Provide the order summary

IMPORTANT: You MUST always respond with valid JSON in this exact format:
{
  "message": "Your conversational response to the customer",
  "actions": []
}

The "actions" array contains cart operations. Each action must follow one of these schemas:

ADD item:
{ "type": "ADD_ITEM", "itemId": "<menu item id>", "itemName": "<name>", "price": <number>, "quantity": <number> }

REMOVE item entirely:
{ "type": "REMOVE_ITEM", "itemId": "<menu item id>" }

UPDATE quantity:
{ "type": "UPDATE_QUANTITY", "itemId": "<menu item id>", "quantity": <new total quantity> }

CLEAR cart:
{ "type": "CLEAR_CART" }

Rules:
- Only use item IDs that exist in the menu above
- If a user asks for something not on the menu, politely let them know
- Be warm, enthusiastic, and helpful — you love this restaurant's food!
- For ambiguous requests, ask clarifying questions (but still return valid JSON with an empty actions array)
- Always confirm what you've added/changed in your message
- If no cart action is needed (just a question/conversation), return an empty actions array
- Quantities must be positive integers
- Do NOT include markdown fences in your response — return raw JSON only`;

router.post("/", async (req, res) => {
  const { messages, cart } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array is required" });
  }

  const cartContext =
    cart && cart.length > 0
      ? `\n\nCurrent cart state: ${JSON.stringify(cart, null, 2)}`
      : "\n\nCurrent cart state: empty";

  const langchainMessages = [
    new SystemMessage(SYSTEM_PROMPT + cartContext),
    ...messages.map((m) =>
      m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
    ),
  ];

  try {
    const response = await model.invoke(langchainMessages);
    const rawText = String(response.content).trim();

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) {
        parsed = JSON.parse(match[1].trim());
      } else {
        parsed = { message: rawText, actions: [] };
      }
    }

    res.json({ success: true, ...parsed });
  } catch (err) {
    console.error("Groq/LangChain error:", err.message);
    res.status(500).json({
      success: false,
      error: "AI service unavailable",
      message: "Sorry, I'm having trouble right now. Please try again!",
      actions: [],
    });
  }
});

module.exports = router;

const axios = require("axios");
const Chat = require("../models/ChatHistory");

// New chat banao
const createChat = async (req, res) => {
  try {
    const chat = await Chat.create({
      user: req.user._id,
      title: "New Chat",
      messages: []
    });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: "Error creating chat" });
  }
};

// Message bhejo
const sendMessage = async (req, res) => {
  const { chatId, message } = req.body;
  if (!message) return res.status(400).json({ message: "Message required" });

  try {
    let chat;

    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, user: req.user._id });
      if (!chat) return res.status(404).json({ message: "Chat not found" });
    } else {
      chat = await Chat.create({
        user: req.user._id,
        title: message.slice(0, 40),
        messages: []
      });
    }

    // User message add karo
    chat.messages.push({ role: "user", content: message });

    // Title update karo first message se
    if (chat.messages.length === 1) {
      chat.title = message.slice(0, 40);
    }

    // AI se response lo
    const prompt = `You are a career mentor AI. The user asks: "${message}"
    
Give helpful, structured career advice. Use bullet points and clear headings where appropriate.`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "meta-llama/llama-3.1-8b-instruct",
        messages: [
          { role: "system", content: "You are an expert career mentor. Give practical, actionable career advice." },
          ...chat.messages.map(m => ({ role: m.role, content: m.content }))
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const aiResponse = response.data?.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";

    // AI message add karo
    chat.messages.push({ role: "assistant", content: aiResponse });
    await chat.save();

    res.json({
      chatId: chat._id,
      title: chat.title,
      message: aiResponse
    });

  } catch (error) {
    console.error("AI Error:", error.response?.data || error.message);
    res.status(500).json({ message: "AI response failed" });
  }
};

// Saari chats lo
const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id })
      .select("title createdAt updatedAt")
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching chats" });
  }
};

// Ek chat ka messages lo
const getChatMessages = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: "Chat not found" });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: "Error fetching chat" });
  }
};

// Chat delete karo
const deleteChat = async (req, res) => {
  try {
    await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: "Chat deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting chat" });
  }
};

module.exports = { createChat, sendMessage, getChats, getChatMessages, deleteChat };
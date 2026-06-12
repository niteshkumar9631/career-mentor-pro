const express = require("express");
const router = express.Router();
const { createChat, sendMessage, getChats, getChatMessages, deleteChat } = require("../controllers/careerController");
const { protect } = require("../middleware/authMiddleware");

router.post("/chat", protect, sendMessage);
router.post("/chat/new", protect, createChat);
router.get("/chats", protect, getChats);
router.get("/chat/:id", protect, getChatMessages);
router.delete("/chat/:id", protect, deleteChat);

module.exports = router;
import express from "express";
import mongoose from "mongoose";
import auth from "../middleware/auth.js";
import Conversation from "../models/Conversation.js";

const router = express.Router();
router.use(auth);

router.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message:
        "Database not connected. Connect MongoDB and restart the Node server.",
    });
  }
  const uid = req.user?.id;
  if (!uid || !mongoose.Types.ObjectId.isValid(String(uid))) {
    return res.status(403).json({
      message:
        "Saved chats need a database account. Log out, ensure MongoDB is running, then register or log in again.",
    });
  }
  next();
});

/** List conversations for the logged-in user (recents) */
router.get("/", async (req, res) => {
  try {
    const list = await Conversation.find({ userId: String(req.user.id) })
      .sort({ updatedAt: -1 })
      .select("title updatedAt createdAt")
      .lean();
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/** Create a new empty conversation */
router.post("/", async (req, res) => {
  try {
    const c = await Conversation.create({
      userId: String(req.user.id),
      title: "New chat",
    });
    res.status(201).json(c);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/** Get one conversation with all messages */
router.get("/:id", async (req, res) => {
  try {
    const c = await Conversation.findOne({
      _id: req.params.id,
      userId: String(req.user.id),
    }).lean();
    if (!c) return res.status(404).json({ message: "Not found" });
    res.json(c);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/** Rename conversation */
router.patch("/:id", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== "string")
      return res.status(400).json({ message: "title required" });
    const c = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: String(req.user.id) },
      { title: title.slice(0, 120) },
      { new: true }
    ).select("title updatedAt _id");
    if (!c) return res.status(404).json({ message: "Not found" });
    res.json(c);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/** Delete conversation */
router.delete("/:id", async (req, res) => {
  try {
    const r = await Conversation.deleteOne({
      _id: req.params.id,
      userId: String(req.user.id),
    });
    if (r.deletedCount === 0)
      return res.status(404).json({ message: "Not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/** Append a single message (user or bot) */
router.post("/:id/messages", async (req, res) => {
  try {
    const { sender, text, corrected } = req.body;
    if (!sender || !["user", "bot"].includes(sender))
      return res.status(400).json({ message: "sender must be user or bot" });
    if (typeof text !== "string")
      return res.status(400).json({ message: "text required" });

    const c = await Conversation.findOne({
      _id: req.params.id,
      userId: String(req.user.id),
    });
    if (!c) return res.status(404).json({ message: "Not found" });

    c.messages.push({
      sender,
      text,
      corrected: corrected || undefined,
    });

    if (
      c.title === "New chat" &&
      sender === "user" &&
      text.trim().length > 0
    ) {
      const t = text.trim();
      c.title = t.length > 60 ? `${t.slice(0, 57)}...` : t;
    }

    await c.save();
    res.json(c);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

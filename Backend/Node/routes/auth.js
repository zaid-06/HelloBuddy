import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();
const router = express.Router();

// =======================
// 🔹 MULTER SETUP
// =======================
const uploadDir = "uploads/";

// ensure upload folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// Fallback store for environments where MongoDB is unavailable.
const memoryUsers = new Map();

const isDbConnected = () => mongoose.connection.readyState === 1;

const findUserByEmail = async (email) => {
  if (isDbConnected()) return User.findOne({ email });
  return memoryUsers.get(email) || null;
};

const createUserRecord = async ({ email, password, name }) => {
  if (isDbConnected()) return User.create({ email, password, name });

  const user = {
    _id: `mem_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    email,
    password,
    name: name || "",
    image: "",
  };
  memoryUsers.set(email, user);
  return user;
};

const updateUserImageRecord = async (email, image) => {
  if (isDbConnected()) {
    return User.findOneAndUpdate({ email }, { image }, { new: true });
  }

  const existing = memoryUsers.get(email);
  if (!existing) return null;
  existing.image = image;
  memoryUsers.set(email, existing);
  return existing;
};

// =======================
// 📝 REGISTER
// =======================
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email & password required" });

    const existing = await findUserByEmail(email);
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await createUserRecord({ email, password: hashed, name });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.status(201).json({
      message: "User registered",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// =======================
// 🔑 LOGIN
// =======================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// =======================
// 🔹 UPDATE USER IMAGE (JSON method)
// =======================
router.put("/update-user", async (req, res) => {
  try {
    const { email, image } = req.body;

    if (!email || !image) {
      return res.status(400).json({ message: "Email and image are required" });
    }

    const user = await updateUserImageRecord(email, image);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      message: "Profile image updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        image: user.image,
      },
    });
  } catch (err) {
    console.error("❌ Error updating image:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// =======================
// 📤 UPLOAD IMAGE (Multer method)
// =======================
router.post("/upload-image", upload.single("image"), async (req, res) => {
  try {
    const { email } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No image file uploaded" });
    }

    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;

    const user = await updateUserImageRecord(email, imageUrl);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      message: "Image uploaded successfully",
      user,
    });
  } catch (err) {
    console.error("❌ Upload failed:", err);
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

export default router;


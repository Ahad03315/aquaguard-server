const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const dotenv = require("dotenv");

// Load .env file
dotenv.config();

// Load Firebase service account file (must be in same folder)
const serviceAccount = require("./serviceAccount.json");

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DB_URL, // Realtime Database URL from .env
});

// Firebase Realtime Database reference
const db = admin.database();

// Create Express app
const app = express();
app.use(cors());
app.use(express.json());

// 🔥 Route: Check if the server is running
app.get("/", (req, res) => {
  res.send("AquaGuard Server is Running ✔️");
});

// 🔥 Route: Get latest data from Realtime Database
app.get("/get-latest", async (req, res) => {
  try {
    const ref = db.ref("aquaguard/data");
    const snapshot = await ref.get();

    if (!snapshot.exists()) {
      return res.status(404).json({ message: "No data found!" });
    }

    res.json({
      status: "success",
      data: snapshot.val(),
    });
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).json({ error: error.message });
  }
});

// 🔥 Route: Save AI results into Firestore
app.post("/save-ai-result", async (req, res) => {
  try {
    const { classification, leakStatus, prediction, timestamp } = req.body;

    const firestore = admin.firestore();

    await firestore.collection("ai_results").add({
      classification,
      leakStatus,
      prediction,
      timestamp: timestamp || new Date().toISOString(),
    });

    res.json({ status: "saved" });
  } catch (error) {
    console.error("Error saving data:", error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AquaGuard Server running on port ${PORT}`);
});

import express from "express";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";

const app = express();

// Middleware
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/locationDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

const locationSchema = new mongoose.Schema({
  name: String,
  coordinates: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  timestamp: { type: Date, default: Date.now },
});

const Location = mongoose.model("Location", locationSchema);

app.post("/api/location", async (req, res) => {
  try {
    console.log('📍 Received location request:', req.body);
    const { name, latitude, longitude } = req.body;
    const newLocation = new Location({
      name,
      coordinates: { type: "Point", coordinates: [longitude, latitude] },
    });
    await newLocation.save();

    // Save to JSON file
    const jsonPath = path.join(process.cwd(), 'locations.json');
    let locations = [];
    if (fs.existsSync(jsonPath)) {
      const data = fs.readFileSync(jsonPath, 'utf8');
      locations = JSON.parse(data);
    }
    locations.push({
      name,
      latitude,
      longitude,
      timestamp: new Date()
    });
    fs.writeFileSync(jsonPath, JSON.stringify(locations, null, 2));
    console.log('✅ Location saved to JSON file:', { name, latitude, longitude });

    res.status(201).json({ message: "📍 Location saved", newLocation });
  } catch (err) {
    console.error('❌ Error saving location:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/locations", async (req, res) => {
  const locations = await Location.find();
  res.json(locations);
});

const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);

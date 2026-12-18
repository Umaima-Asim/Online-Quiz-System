
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const quizRoutes = require("./routes/quizRoutes");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        message: "Online Quiz System API is running",
        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected"
    });
});

// Quiz API routes
app.use("/api/quizzes", quizRoutes);

const PORT = process.env.PORT || 3000;

// Connect MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });

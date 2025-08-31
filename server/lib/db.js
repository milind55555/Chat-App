import mongoose from "mongoose";

// Function to connect to MongoDB
export const connectDB = async () => {
    try {
        // Accept common env var names and prepare a local fallback for development
        const envUri = process.env.MONDODB_URI || process.env.MONGO_URI || process.env.MONGODB_URL;
        const fallbackUri = "mongodb://127.0.0.1:27017/chat-app";

        mongoose.connection.on("connected", () => {
            console.log("MongoDB connected");
        });
        mongoose.connection.on("error", (err) => {
            console.error("MongoDB connection error:", err);
        });
        mongoose.connection.on("disconnected", () => {
            console.warn("MongoDB disconnected");
        });

            // If an environment URI is provided, use it and fail fast on error
            if (envUri) {
                console.log("Attempting MongoDB (env) connection to:", envUri.startsWith("mongodb") ? envUri.split("@").pop() : envUri);
                try {
                    await mongoose.connect(envUri, { serverSelectionTimeoutMS: 5000 });
                    return true;
                } catch (err) {
                    console.error("Primary MongoDB (env) connection failed:", err && err.message ? err.message : err);
                    // Fail fast so you can fix Atlas / whitelist issues instead of silently falling back
                    return false;
                }
            }

            // No env URI provided: use local fallback for development
            console.log("No MongoDB env URI provided, attempting local MongoDB at", fallbackUri);
            await mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 5000 });
            return true;
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error && error.message ? error.message : error);
        return false;
    }
};
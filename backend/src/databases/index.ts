import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";
import { HttpsProxyAgent } from "https-proxy-agent";
import { Agent } from "https";

// Get Fixie URL from environment
const fixieUrl = process.env.FIXIE_URL;
let proxyAgent: Agent | null = null;

if (fixieUrl) {
    proxyAgent = new HttpsProxyAgent(fixieUrl);
}

console.log("MongoDB Connection Details:", {
    host: DB_HOST,
    database: DB_NAME,
    username: DB_USERNAME ? "set" : "missing",
    password: DB_PASS ? "set" : "missing",
    usingProxy: !!proxyAgent,
});

export const dbConnection = {
    url:
        process.env.MONGODB_URI ||
        `mongodb+srv://${DB_USERNAME}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority&authSource=admin&ssl=true`,
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        retryWrites: true,
        w: "majority",
        ssl: true,
        authSource: "admin",
        ...(proxyAgent
            ? {
                  httpsAgent: proxyAgent,
              }
            : {}),
    },
};

// Add error handlers for better debugging
mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err);
    console.error(
        "Connection URL:",
        dbConnection.url.replace(/:([^@]+)@/, ":****@")
    );
    console.error("Connection Options:", dbConnection.options);
    process.exit(1);
});

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected successfully");
});

// Add connection timeout handler
mongoose.connection.on("timeout", () => {
    console.error("MongoDB connection timeout");
});

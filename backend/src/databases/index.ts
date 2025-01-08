import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";

// Get Fixie URL from environment
const fixieUrl = process.env.FIXIE_URL;
console.log("Environment check:", {
    FIXIE_URL: process.env.FIXIE_URL ? "set" : "not set",
    NODE_ENV: process.env.NODE_ENV,
});

let proxyConfig = null;

if (fixieUrl) {
    const fixieData = fixieUrl.split(new RegExp("[/(:\\/@/]+"));
    console.log("Fixie data:", fixieData);
    proxyConfig = {
        proxyUsername: fixieData[1],
        proxyPassword: fixieData[2],
        proxyHost: fixieData[3],
        proxyPort: parseInt(fixieData[4]) || 80,
    };

    console.log("Proxy Config:", {
        host: proxyConfig.proxyHost,
        port: proxyConfig.proxyPort,
        username: proxyConfig.proxyUsername,
    });
}

console.log("MongoDB Connection Details:", {
    host: DB_HOST,
    database: DB_NAME,
    username: DB_USERNAME ? "set" : "missing",
    password: DB_PASS ? "set" : "missing",
    usingProxy: !!proxyConfig,
});

const mongoUrl =
    process.env.MONGODB_URI ||
    `mongodb+srv://${DB_USERNAME}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority&authSource=admin&ssl=true`;

// Export the connection config
export const dbConnection = {
    url: mongoUrl,
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 30000,
        retryWrites: true,
        w: "majority",
        ssl: true,
        authSource: "admin",
        ...proxyConfig,
    },
};

// Keep the error handlers
mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err);
    console.error("Connection URL:", mongoUrl.replace(/:([^@]+)@/, ":****@"));
    console.error("Connection Options:", dbConnection.options);
});

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected successfully");
});

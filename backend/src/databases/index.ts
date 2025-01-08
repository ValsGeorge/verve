import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";

// Get Fixie SOCKS URL from environment
const fixieSocksUrl = process.env.FIXIE_SOCKS_HOST;
let proxyConfig = null;

if (fixieSocksUrl) {
    const fixieData = fixieSocksUrl.split(new RegExp("[/(:\\/@/]+"));
    console.log("Fixie SOCKS data:", {
        username: fixieData[0],
        host: fixieData[2],
        port: fixieData[3],
    });
    proxyConfig = {
        proxyUsername: fixieData[0],
        proxyPassword: fixieData[1],
        proxyHost: fixieData[2],
        proxyPort: parseInt(fixieData[3]),
    };
}

console.log("MongoDB Connection Details:", {
    host: DB_HOST,
    database: DB_NAME,
    username: DB_USERNAME ? "set" : "missing",
    password: DB_PASS ? "set" : "missing",
    usingProxy: !!proxyConfig,
    proxyHost: proxyConfig?.proxyHost,
    proxyPort: proxyConfig?.proxyPort,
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
        ...proxyConfig,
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

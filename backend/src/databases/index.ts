import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";
import dns from "dns";
import util from "util";

const lookup = util.promisify(dns.lookup);

// Get Fixie SOCKS URL from environment
const fixieSocksUrl = process.env.FIXIE_SOCKS_HOST;
let proxyConfig = null;

if (fixieSocksUrl) {
    const [username, password, host, port] = fixieSocksUrl.split(
        new RegExp("[/(:\\/@/]+")
    );

    // Look up the actual IP
    lookup(host).then(({ address }) => {
        console.log("Fixie SOCKS IP:", {
            host,
            ip: address,
            port,
        });
    });

    proxyConfig = {
        proxyHost: host,
        proxyPort: parseInt(port),
        proxyUsername: username,
        proxyPassword: password,
    };

    console.log("SOCKS Proxy Config:", {
        host,
        port,
        username,
    });
}

console.log("MongoDB Connection Details:", {
    host: DB_HOST,
    database: DB_NAME,
    username: DB_USERNAME ? "set" : "missing",
    password: DB_PASS ? "set" : "missing",
    usingProxy: !!proxyConfig,
});

export const dbConnection = {
    url:
        process.env.MONGODB_URI ||
        `mongodb+srv://${DB_USERNAME}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority&authSource=admin&ssl=true`,
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 30000, // Increased timeout
        retryWrites: true,
        w: "majority",
        ssl: true,
        authSource: "admin",
        ...proxyConfig,
        family: 4, // Force IPv4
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

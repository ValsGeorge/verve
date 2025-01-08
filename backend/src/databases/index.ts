import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";
import { SocksProxyAgent } from "socks-proxy-agent";
import dns from "dns";
import util from "util";

const lookup = util.promisify(dns.lookup);

// Get Fixie SOCKS URL from environment
const fixieSocksUrl = process.env.FIXIE_SOCKS_HOST;
let proxyAgent = null;

if (fixieSocksUrl) {
    // Convert HTTP format to SOCKS format
    const [username, password, host, port] = fixieSocksUrl.split(
        new RegExp("[/(:\\/@/]+")
    );
    const socksUrl = `socks5://${username}:${password}@${host}:${port}`;
    proxyAgent = new SocksProxyAgent(socksUrl);

    // Look up the actual IP
    lookup(host).then(({ address }) => {
        console.log("Fixie SOCKS IP:", {
            host,
            ip: address,
            port,
        });
    });

    console.log("SOCKS Proxy Config:", {
        url: socksUrl.replace(/:([^@]+)@/, ":****@"),
        host,
        port,
    });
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
        ...(proxyAgent ? { httpsAgent: proxyAgent } : {}),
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

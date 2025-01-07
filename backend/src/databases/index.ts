import { DB_HOST, DB_USERNAME, DB_PASS, DB_NAME } from "../config";
import mongoose from "mongoose";

export const dbConnection = {
    url: `mongodb+srv://${DB_USERNAME}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority`,
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    },
};

// Add error handlers for better debugging
mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
});

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected successfully");
});

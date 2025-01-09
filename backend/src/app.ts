import path from "path";
if (process.env.NODE_ENV === "production") {
    require("module-alias/register");
}
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import { connect, set } from "mongoose";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { NODE_ENV, PORT, LOG_FORMAT, ORIGIN, CREDENTIALS } from "./config";
import { dbConnection } from "@databases";
import { Routes } from "@interfaces/routes.interface";
import errorMiddleware from "@middlewares/error.middleware";
import { logger, stream } from "@utils/logger";
import { Server } from "socket.io";
import { createServer } from "http";
import initSocketIO from "./socket";
import securityMiddleware from "@middlewares/security.middleware";

class App {
    public app: express.Application;
    public env: string;
    public port: string | number;
    public server: any;
    public io: Server;
    private routes: Routes[] = [];

    constructor() {
        this.app = express();
        console.log("NODE_ENV from process.env:", process.env.NODE_ENV);
        console.log("NODE_ENV from config:", NODE_ENV);

        this.env = process.env.NODE_ENV || NODE_ENV || "development";
        console.log("Final environment setting:", this.env);

        this.port = process.env.PORT || 8000;

        // Create HTTP server
        this.server = createServer(this.app);

        // Initialize Socket.IO with the HTTP server
        this.io = new Server(this.server, {
            cors: {
                origin: [
                    "http://localhost:4200",
                    "http://localhost:8080",
                    "http://192.168.1.2:8080",
                    "https://verve-iie4.onrender.com",
                    // Add any other origins you need
                ],
                methods: ["GET", "POST"],
                credentials: true,
            },
        });

        this.app.use(
            helmet({
                contentSecurityPolicy: {
                    directives: {
                        defaultSrc: ["'self'"],
                        scriptSrc: [
                            "'self'",
                            "'unsafe-inline'",
                            "'unsafe-eval'",
                            "'unsafe-hashes'",
                        ],
                        styleSrc: [
                            "'self'",
                            "'unsafe-inline'",
                            "https://fonts.googleapis.com",
                            "https://cdn.jsdelivr.net",
                        ],
                        connectSrc: [
                            "'self'",
                            "https://verve-iie4.onrender.com",
                            "wss://verve-iie4.onrender.com",
                            "ws://verve-iie4.onrender.com",
                            "http://verve-iie4.onrender.com",
                        ],
                        fontSrc: [
                            "'self'",
                            "https:",
                            "data:",
                            "https://fonts.gstatic.com",
                        ],
                        scriptSrcAttr: ["'unsafe-inline'"],
                        objectSrc: ["'none'"],
                        mediaSrc: ["'self'"],
                        frameSrc: ["'none'"],
                        imgSrc: [
                            "'self'",
                            "data:",
                            "blob:",
                            "https:",
                            "http://localhost:8000",
                            "http://localhost:*",
                            "https://res.cloudinary.com",
                        ],
                        workerSrc: ["'self'", "blob:"],
                    },
                    reportOnly: false,
                },
                crossOriginEmbedderPolicy: false,
                crossOriginResourcePolicy: { policy: "cross-origin" },
            })
        );
    }

    public async initialize(routes: Routes[]) {
        await this.connectToDatabase();
        this.initializeMiddleware();
        this.initializeRoutes(routes);

        if (this.env !== "production") {
            this.initializeSwagger();
        }

        this.initializeSocket();
        this.initializeErrorHandling();
    }

    public listen() {
        // Use this.server instead of this.app
        this.server.listen(this.port, () => {
            logger.info(`======= ENV: ${this.env} ========`);
            logger.info(`🚀 App listening on the port ${this.port}`);
            logger.info(`=================================`);
        });
    }

    private initializeSocket() {
        // Pass the io instance to the socket initialization
        initSocketIO(this.io);
    }

    public getServer() {
        return this.app;
    }

    private async connectToDatabase() {
        if (this.env !== "production") {
            set("debug", true);
        }
        set("strictQuery", true);

        return await connect(dbConnection.url)
            .then(() => {
                logger.info(`=================================`);
                logger.info(`📚 App connected to the database`);
            })
            .catch((error) => {
                logger.error(`=================================`);
                logger.error(`💔 App failed to connect to the database`);
                logger.error(`URL: ${dbConnection.url}`);
                logger.error(`Error details:`, {
                    name: error.name,
                    message: error.message,
                    code: error.code,
                });
                logger.error(error);
            });
    }

    private initializeMiddleware() {
        this.app.use(morgan(LOG_FORMAT, { stream }));
        this.app.use(
            cors({
                origin: [
                    "http://localhost:4200",
                    "http://localhost:8080",
                    "http://192.168.1.2:8080",
                    "https://verve-iie4.onrender.com",
                    // Add any other origins you need
                ],
                credentials: true,
                methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
                allowedHeaders: ["Content-Type", "Authorization"],
            })
        );
        this.app.use(hpp());
        this.app.use(helmet({ crossOriginResourcePolicy: false }));
        this.app.use(compression());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(cookieParser());
        this.app.use(securityMiddleware);

        // API Routes should be initialized BEFORE the static file serving
        this.initializeRoutes(this.routes);

        if (this.env === "production") {
            const frontendPath = path.join(
                __dirname,
                "../../frontend/dist/frontend"
            );

            // Serve static files
            this.app.use(express.static(frontendPath));

            // Modify the catch-all route to check for API endpoints more specifically
            this.app.get("*", (req, res, next) => {
                const apiPrefixes = [
                    "/auth/",
                    "/boards/",
                    "/users/",
                    "/socket.io/",
                    "/messages/",
                    "/categories/",
                    "/tasks/",
                    "/timers/",
                    "/sessions/",
                    "/api/",
                    "/uploads/",
                ];

                // Check for exact API endpoints
                if (apiPrefixes.some((prefix) => req.url.startsWith(prefix))) {
                    return next();
                }

                res.sendFile(path.join(frontendPath, "index.html"));
            });
        }
    }

    private initializeRoutes(routes: Routes[]) {
        routes.forEach((route) => {
            this.app.use("/", route.router);
        });
    }

    private initializeSwagger() {
        const options = {
            swaggerDefinition: {
                info: {
                    title: "REST API",
                    version: "1.0.0",
                    description: "Example docs",
                },
            },
            apis: ["swagger.yaml"],
        };

        const specs = swaggerJSDoc(options);
        this.app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));
    }

    private initializeErrorHandling() {
        this.app.use(errorMiddleware);
    }
}

export default App;

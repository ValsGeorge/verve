import { Socket, Server } from "socket.io";
import authMiddlewareSocket from "./middlewares/socket.middleware";
import { User } from "./interfaces/users.interface";
import UserService from "./services/users.service";

interface ISocket extends Socket {
    decoded?: any;
}

const onlineUsers: { [key: string]: User } = {};
const connectedUsers: { [key: string]: string } = {};

// Each serverId will have a mapping to channelIds, and each channelId will have a set of user ids
// that are connected to that server and channel.
const serverChannelUsers: {
    [serverId: string]: { [channelId: string]: Set<string> };
} = {};

const initSocketIO = () => {
    console.log("Setting up socket.io server");
    const io = new Server(3000, {
        cors: {
            origin: "http://localhost:4200",
            methods: ["GET", "POST"],
            credentials: true,
        },
    });
    io.use((socket: ISocket, next) => {
        if (socket.handshake.headers.cookie) {
            const token: string = socket.handshake.headers.cookie.split("=")[1];
            authMiddlewareSocket(token, socket, next);
        } else {
            next(new Error("Authentication error"));
        }
    }).on("connection", async (socket: ISocket) => {
        console.log("user connected", socket.id);
        const userId = (socket.decoded as any).id;
        const user = await new UserService().findUserById(userId);

        onlineUsers[userId] = user;
        connectedUsers[userId] = socket.id;

        // Broadcast the updated online user list to all clients
        io.emit("updateOnlineUsers", Object.values(onlineUsers));

        try {
        } catch (error) {
            console.error("Error fetching user details:", error);
        }

        socket.on("disconnect", () => {
            console.log("user disconnected", socket.id);
            delete onlineUsers[userId];

            // Broadcast the updated online user list to all clients
            io.emit("updateOnlineUsers", Object.values(onlineUsers));
        });
    });
};

export default initSocketIO;

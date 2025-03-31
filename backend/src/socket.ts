import { Socket, Server } from "socket.io";
import authMiddlewareSocket from "./middlewares/socket.middleware";
import { User } from "./interfaces/users.interface";
import UserService from "./services/users.service";
import BoardService from "./services/boards.service";
import TimerService from "./services/timers.service";
import MessageService from "./services/messages.service";
import { Boards } from "./interfaces/boards.interface";

interface ISocket extends Socket {
    decoded?: any;
}

interface SocketRoomState {
    onlineUsers: { [userId: string]: User };
    connectedSockets: { [userId: string]: string };
    userBoards: { [userId: string]: string[] }; // userId -> array of boardIds
    boardMembers: { [boardId: string]: Set<string> }; // boardId -> Set of userIds
    boardHosts: { [boardId: string]: string }; // boardId -> hostId
}

const state: SocketRoomState = {
    onlineUsers: {},
    connectedSockets: {},
    userBoards: {},
    boardMembers: {},
    boardHosts: {},
};

const initSocketIO = (io: Server) => {
    try {
        console.log("Setting up socket.io server");

        io.use((socket: ISocket, next) => {
            try {
                if (socket.handshake.headers.cookie) {
                    const token: string = socket.handshake.auth.token;
                    authMiddlewareSocket(token, socket, next);
                } else {
                    next(new Error("Authentication error"));
                }
            } catch (error) {
                console.error("Socket middleware error:", error);
                next(new Error("Internal server error"));
            }
        }).on("connection", async (socket: ISocket) =>
            handleConnection(socket, io)
        );

        io.on("error", (error) => {
            console.error("IO Server error:", error);
        });
    } catch (error) {
        console.error("Failed to initialize socket server:", error);
    }
};

const handleConnection = async (socket: ISocket, io: Server) => {
    try {
        const userId = (socket.decoded as any).id;
        console.log("User connected:", userId, "Socket ID:", socket.id);

        await setupUserConnection(userId, socket);
        await joinUserBoards(userId, socket);
        setupEventListeners(socket, io, userId);
        handleDisconnect(socket, io, userId);
    } catch (error) {
        console.error("Error in connection handler:", error);
        socket.disconnect();
    }
};

const setupUserConnection = async (userId: string, socket: ISocket) => {
    try {
        const userService = new UserService();
        const user = await userService.findUserById(userId);
        state.onlineUsers[userId] = user;
        state.connectedSockets[userId] = socket.id;
        state.userBoards[userId] = [];
    } catch (error) {
        console.error("Error setting up user connection:", error);
        throw error;
    }
};

const joinUserBoards = async (userId: string, socket: ISocket) => {
    try {
        const boardService = new BoardService();

        // Join boards where user is a member
        const memberBoards = await boardService.findBoardsByUserId(userId);
        for (const board of memberBoards) {
            const roomId = `board:${board.id}`;
            socket.join(roomId);

            if (!state.boardMembers[board.id]) {
                state.boardMembers[board.id] = new Set();
            }
            state.boardMembers[board.id].add(userId);
            state.userBoards[userId].push(board.id);

            console.log(`User ${userId} joined board ${board.id} as member`);
        }

        // Join board where user is a host
        const hostBoard = await boardService.findBoardByHostId(userId);
        if (hostBoard) {
            const roomId = `board:${hostBoard.id}`;
            socket.join(roomId);
            state.boardHosts[hostBoard.id] = userId;
            console.log(`User ${userId} joined board ${hostBoard.id} as host`);
        }
    } catch (error) {
        console.error("Error joining boards:", error);
        throw error;
    }
};

const setupEventListeners = (socket: ISocket, io: Server, userId: string) => {
    // Message events
    socket.on("sendMessage", async (data) => {
        try {
            console.log("sendMessage: ", data);
            const messageService = new MessageService();
            const message = await messageService.createMessage({
                ...data,
                user: userId,
            });

            io.to(`board:${data.boardId}`).emit("receiveMessage", message);
        } catch (error) {
            console.error("Error sending message:", error);
        }
    });

    // Timer events
    socket.on("startTimer", async (data) => {
        console.log("startTimer: ", data);
        const boardId = state.userBoards[userId]?.[0];
        if (boardId && state.boardHosts[boardId] === userId) {
            io.to(`board:${boardId}`).emit("board", {
                message: "start",
                timerData: data,
            });
        }
    });

    socket.on("pauseTimer", async (data) => {
        console.log("pauseTimer: ", data);
        const boardId = state.userBoards[userId]?.[0];
        if (boardId && state.boardHosts[boardId] === userId) {
            io.to(`board:${boardId}`).emit("board", {
                message: "pause",
                timerData: data,
            });
        }
    });

    socket.on("resetTimer", async (data) => {
        console.log("resetTimer: ", data);
        const boardId = state.userBoards[userId]?.[0];
        if (boardId && state.boardHosts[boardId] === userId) {
            io.to(`board:${boardId}`).emit("board", {
                message: "reset",
                timerData: data,
            });
        }
    });

    socket.on("getBoardTimer", (data) => {
        console.log("getBoardTimer: ", data);
        const boardId = state.userBoards[userId]?.[0];
        if (boardId && state.boardHosts[boardId] === userId) {
            io.to(`board:${boardId}`).emit("updateBoardTimer", data);
        }
    });

    // Error handling
    socket.on("error", (error) => {
        console.error("Socket error for user", userId, ":", error);
    });

    // Seen message event
    socket.on("markMessageAsSeen", async (data) => {
        try {
            const messageService = new MessageService();
            const userService = new UserService();
            const user = await userService.findUserById(userId);
            const message = await messageService.findMessageById(
                data.messageId
            );

            // Check if user has already seen the message
            if (message.seenBy.some((user) => user.id === userId)) {
                return;
            }

            const updatedMessage = await messageService.markMessageAsSeen(
                data.messageId,
                user
            );

            io.to(`board:${message.board}`).emit("updateSeenMessage", {
                messageId: updatedMessage.id,
                seenBy: updatedMessage.seenBy,
                userId: userId,
            });
        } catch (error) {
            console.error("Error marking message as seen:", error);
        }
    });

    // Add task update handler
    socket.on("taskUpdate", async (data) => {
        try {
            console.log("taskUpdate: ", data);
            socket.to(`board:${data.board}`).emit("taskUpdate", {
                action: data.action,
                task: data.task,
            });
        } catch (error) {
            console.error("Error handling task update:", error);
        }
    });

    // Add category update handler
    socket.on("categoryUpdate", async (data) => {
        try {
            socket.to(`board:${data.board}`).emit("categoryUpdate", {
                // action can be create, update or delete
                action: data.action,
                category: data.category,
            });
        } catch (error) {
            console.error("Error handling category update:", error);
        }
    });

    // Add task reorder handler
    socket.on("taskReorder", async (data) => {
        try {
            console.log("taskReorder: ", data);
            if (data && data.sourceTasks && data.targetTasks) {
                io.to(`board:${data.boardId}`).emit("taskReorder", {
                    sourceCategory: data.sourceCategory,
                    targetCategory: data.targetCategory,
                    sourceTasks: data.sourceTasks,
                    targetTasks: data.targetTasks,
                });
            } else {
                console.error("Invalid task reorder data:", data);
            }
        } catch (error) {
            console.error("Error handling task reorder:", error);
        }
    });

    socket.on("categoryReorder", async (data) => {
        console.log("categoryReorder: ", data);
        io.to(`board:${data.boardId}`).emit("categoryReorder", {
            categories: data.categories,
        });
    });

    socket.on("taskAttachmentUpdate", async (data) => {
        console.log("taskAttachmentUpdate: ", data);
        io.to(`board:${data.board}`).emit("taskAttachmentUpdate", {
            action: data.action,
            task: data.task,
            attachment: data.attachment,
        });
    });
};

const handleDisconnect = (socket: ISocket, io: Server, userId: string) => {
    socket.on("disconnect", () => {
        try {
            console.log("User disconnected:", userId);

            // Remove user from all board rooms
            if (state.userBoards[userId]) {
                state.userBoards[userId].forEach((boardId) => {
                    state.boardMembers[boardId]?.delete(userId);
                    if (state.boardHosts[boardId] === userId) {
                        delete state.boardHosts[boardId];
                    }
                });
            }

            // Cleanup user state
            delete state.onlineUsers[userId];
            delete state.connectedSockets[userId];
            delete state.userBoards[userId];

            // Broadcast updated online users
            io.emit("updateOnlineUsers", Object.values(state.onlineUsers));
        } catch (error) {
            console.error("Error during disconnect:", error);
        }
    });
};

export default initSocketIO;

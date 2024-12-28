import { Socket, Server } from "socket.io";
import authMiddlewareSocket from "./middlewares/socket.middleware";
import { User } from "./interfaces/users.interface";
import UserService from "./services/users.service";
import BoardService from "./services/boards.service";
import TimerService from "./services/timers.service";
import MessageService from "./services/messages.service";

interface ISocket extends Socket {
    decoded?: any;
}

const onlineUsers: { [key: string]: User } = {};
const connectedUsers: { [key: string]: string } = {};
const members: { [key: string]: string } = {};
const hosts: { [key: string]: string } = {};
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
            const token: string = socket.handshake.auth.token;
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

        // check in what board the user is connected
        // if the user is connected to a board, add the user to the board's user list
        // if the user is not connected to any board, add the user to the general channel

        try {
            const boardMember = await new BoardService().findBoardByUserId(
                userId
            );

            if (boardMember) {
                members[userId] = boardMember.id;
            }
        } catch (error) {
            console.error("Error fetching board by user ID:", error.message);
        }

        try {
            const boardHost = await new BoardService().findBoardByHostId(
                userId
            );
            if (boardHost) {
                hosts[userId] = boardHost.id;
            }
        } catch (error) {
            console.error("Error fetching board by host ID:", error.message);
        }

        // add board to the online user

        // Broadcast the updated online user list to all clients
        io.emit("updateOnlineUsers", Object.values(onlineUsers));

        socket.on("getTimer", async (data, callback) => {
            callback({
                status: "ok",
            });

            // find in what board the user is connected
            // if the user is connected to a board, get the timer data from the host timer and emit getTimer only to the user
            // if the user is not connected to any board, do nothing

            // if the user is connected to a board,
            if (members[userId]) {
                const boardId = members[userId];

                // check who is the host of the board
                const boardHost = Object.keys(hosts).find(
                    (hostId) => hosts[hostId] === boardId
                );
                const timerData = await new TimerService().findTimerByBoardId(
                    boardId
                );

                data = {
                    message: "get",
                    timerData,
                    boardId,
                };

                socket.emit("getTimer", data);
            }
        });

        socket.on("startTimer", (data) => {
            // check if user is host of the board
            // if user is host, emit startTimer to all users in the board
            // if user is not host, do nothing

            if (hosts[userId]) {
                console.log("startTimer", data);
                // find in what board the user is host
                const boardId = hosts[userId];

                // find all members in the board except the host
                const boardMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === boardId
                );

                data = {
                    message: "start",
                    ...data,
                    boardId,
                };

                boardMembers.forEach((memberId) => {
                    socket
                        .to(connectedUsers[memberId])
                        .emit("startTimer", data);
                });
            }
        });

        socket.on("pauseTimer", (data) => {
            console.log("pauseTimer", data);

            if (hosts[userId]) {
                const boardId = hosts[userId];
                const boardMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === boardId && memberId !== userId
                );

                data = {
                    message: "pause",
                    ...data,
                    boardId,
                };

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit("pauseTimer", data);
                });
            }
        });

        socket.on("resetTimer", (data) => {
            console.log("resetTimer", data);

            if (hosts[userId]) {
                const boardId = hosts[userId];
                const boardMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === boardId && memberId !== userId
                );

                data = {
                    message: "reset",
                    ...data,
                    boardId,
                };

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit("resetTimer", data);
                });
            }
        });

        socket.on("sendMessage", async (data) => {
            // check if user is in a board
            // if user is in a board, emit sendMessage to all users in the board
            // if user is not in a board, emit sendMessage to all users in the general channel
            console.log("sendMessage", data);
            if (members[userId]) {
                const boardId = members[userId];
                const boardMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === boardId
                );

                // insert the user id to the data and create the message
                data.user = userId;

                const createMessageData =
                    await new MessageService().createMessage(data);

                const user = await new UserService().findUserById(userId);

                const messageBack = {
                    id: createMessageData.id,
                    content: createMessageData.content,
                    user: user,
                    createdAt: createMessageData.createdAt,
                    updatedAt: createMessageData.updatedAt,
                };

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("editMessage", async (message) => {
            // check if user is in a board
            // if user is in a board, emit editMessage to all users in the board
            // if user is not in a board, emit editMessage to all users in the general channel, except the sender

            if (members[userId]) {
                const boardId = members[userId];
                // find all members in the board, except the sender
                const boardMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === boardId && memberId !== userId
                );

                // update the message
                const updateMessageData =
                    await new MessageService().updateMessage(
                        message.id,
                        message
                    );

                const user = await new UserService().findUserById(userId);

                const messageBack = {
                    id: updateMessageData.id,
                    content: updateMessageData.content,
                    user: user,
                    createdAt: updateMessageData.createdAt,
                    updatedAt: updateMessageData.updatedAt,
                };

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("deleteMessage", async (messageId) => {
            // check if user is in a board
            // if user is in a board, emit deleteMessage to all users in the board
            // if user is not in a board, emit deleteMessage to all users in the general channel

            if (members[userId]) {
                const boardId = members[userId];
                const boardMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === boardId
                );

                // delete the message
                const deleteMessageData =
                    await new MessageService().deleteMessage(messageId);
                const messageBack = {
                    id: deleteMessageData.id,
                    content: deleteMessageData.content,
                    user: userId,
                    createdAt: deleteMessageData.createdAt,
                    updatedAt: deleteMessageData.updatedAt,
                    action: "delete",
                };

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("markMessageAsSeen", async (messageId) => {
            // check if user is in a board
            // if user is in a board, emit markMessageAsSeen to all users in the board
            // if user is not in a board, emit markMessageAsSeen to all users in the general channel
            console.log("markMessageAsSeen", messageId);
            if (members[userId]) {
                const boardId = members[userId];
                const boardMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === boardId
                );

                // mark the message as seen, then populate the message user and seenBy fields to be returned
                const markMessageAsSeenData =
                    await new MessageService().markMessageAsSeen(
                        messageId,
                        userId
                    );

                const messageBack = await new MessageService().findMessageById(
                    messageId
                );

                boardMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "markMessageAsSeen",
                        messageBack
                    );
                });
            }
        });

        socket.on("disconnect", () => {
            console.log("user disconnected", socket.id);
            delete onlineUsers[userId];

            // Broadcast the updated online user list to all clients
            io.emit("updateOnlineUsers", Object.values(onlineUsers));
        });
    });
};

export default initSocketIO;

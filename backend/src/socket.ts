import { Socket, Server } from "socket.io";
import authMiddlewareSocket from "./middlewares/socket.middleware";
import { User } from "./interfaces/users.interface";
import UserService from "./services/users.service";
import RoomService from "./services/rooms.service";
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
            console.log("Cookie from socket.io:", socket.handshake.auth.token);
            const token: string = socket.handshake.auth.token;
            console.log("Token from socket.io:", token);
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

        // check in what room the user is connected
        // if the user is connected to a room, add the user to the room's user list
        // if the user is not connected to any room, add the user to the general channel

        try {
            const roomMember = await new RoomService().findRoomByUserId(userId);

            if (roomMember) {
                members[userId] = roomMember.id;
            }
        } catch (error) {
            console.error("Error fetching room by user ID:", error.message);
        }

        try {
            const roomHost = await new RoomService().findRoomByHostId(userId);
            if (roomHost) {
                hosts[userId] = roomHost.id;
            }
        } catch (error) {
            console.error("Error fetching room by host ID:", error.message);
        }

        // add room to the online user

        // Broadcast the updated online user list to all clients
        io.emit("updateOnlineUsers", Object.values(onlineUsers));

        socket.on("getTimer", async (data, callback) => {
            callback({
                status: "ok",
            });

            // find in what room the user is connected
            // if the user is connected to a room, get the timer data from the host timer and emit getTimer only to the user
            // if the user is not connected to any room, do nothing

            // if the user is connected to a room,
            if (members[userId]) {
                const roomId = members[userId];

                // check who is the host of the room
                const roomHost = Object.keys(hosts).find(
                    (hostId) => hosts[hostId] === roomId
                );
                const timerData = await new TimerService().findTimerByUserId(
                    roomHost
                );

                data = {
                    message: "get",
                    timerData,
                    roomId,
                };

                socket.emit("getTimer", data);
            }
        });

        socket.on("startTimer", (data) => {
            // check if user is host of the room
            // if user is host, emit startTimer to all users in the room
            // if user is not host, do nothing

            if (hosts[userId]) {
                console.log("startTimer", data);
                // find in what room the user is host
                const roomId = hosts[userId];

                // find all members in the room except the host
                const roomMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === roomId
                );

                data = {
                    message: "start",
                    ...data,
                    roomId,
                };

                roomMembers.forEach((memberId) => {
                    socket
                        .to(connectedUsers[memberId])
                        .emit("startTimer", data);
                });
            }
        });

        socket.on("pauseTimer", (data) => {
            console.log("pauseTimer", data);

            if (hosts[userId]) {
                const roomId = hosts[userId];
                const roomMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === roomId && memberId !== userId
                );

                data = {
                    message: "pause",
                    ...data,
                    roomId,
                };

                roomMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit("pauseTimer", data);
                });
            }
        });

        socket.on("resetTimer", (data) => {
            console.log("resetTimer", data);

            if (hosts[userId]) {
                const roomId = hosts[userId];
                const roomMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === roomId && memberId !== userId
                );

                data = {
                    message: "reset",
                    ...data,
                    roomId,
                };

                roomMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit("resetTimer", data);
                });
            }
        });

        socket.on("sendMessage", async (data) => {
            // check if user is in a room
            // if user is in a room, emit sendMessage to all users in the room
            // if user is not in a room, emit sendMessage to all users in the general channel
            console.log("sendMessage", data);
            if (members[userId]) {
                const roomId = members[userId];
                const roomMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === roomId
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

                roomMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("editMessage", async (message) => {
            // check if user is in a room
            // if user is in a room, emit editMessage to all users in the room
            // if user is not in a room, emit editMessage to all users in the general channel, except the sender

            if (members[userId]) {
                const roomId = members[userId];
                // find all members in the room, except the sender
                const roomMembers = Object.keys(members).filter(
                    (memberId) =>
                        members[memberId] === roomId && memberId !== userId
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

                roomMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("deleteMessage", async (messageId) => {
            // check if user is in a room
            // if user is in a room, emit deleteMessage to all users in the room
            // if user is not in a room, emit deleteMessage to all users in the general channel

            if (members[userId]) {
                const roomId = members[userId];
                const roomMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === roomId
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

                roomMembers.forEach((memberId) => {
                    io.to(connectedUsers[memberId]).emit(
                        "receiveMessage",
                        messageBack
                    );
                });
            }
        });

        socket.on("markMessageAsSeen", async (messageId) => {
            // check if user is in a room
            // if user is in a room, emit markMessageAsSeen to all users in the room
            // if user is not in a room, emit markMessageAsSeen to all users in the general channel
            console.log("markMessageAsSeen", messageId);
            if (members[userId]) {
                const roomId = members[userId];
                const roomMembers = Object.keys(members).filter(
                    (memberId) => members[memberId] === roomId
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

                roomMembers.forEach((memberId) => {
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

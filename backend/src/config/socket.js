import { Server } from "socket.io";
import { parseCookie } from "cookie";

import redis from "../config/redis.js";
import User from "../models/user.model.js";
import Queue from "../models/queue.model.js";
import QueueTicket from "../models/queue.Ticket.model.js";

import Business from "../models/business.model.js";


const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin:
                process.env.CLIENT_URL ||
                process.env.FRONTEND_URL ||
                "http://localhost:5173",
            credentials: true,
        },
    });


    // Authenticate socket connection using teh session cookie
    io.use(async (socket, next) => {
        try {
            const cookie = parseCookie(
                socket.handshake.headers.cookie || ""
            );

            const sessionId = cookie.session;

            if (!sessionId) {
                return next(new Error("Authentication required"));
            }
            const sessionData = await redis.get(`session:${sessionId}`);

            if (!sessionData) {
                return next(new Error("Session expired"));
            }
            const { userData } = JSON.parse(sessionData);
            const userId = userData?.userId;
            if (!userId) {
                return next(new Error("Invalid session"));
            }

            const user = await User.findById(userId).select("-__v");
            if (!user) {
                return next(new Error("User not found"));
            }

            socket.data.user = user;
            next();

        } catch (error) {
            console.error("Socket authentication error:", error);
            next(new Error("Socket authentication failed"));
        }
    });
    ///

    io.on("connection", (socket) => {

        console.log(`Socket connected:${socket.id}`);

        // Subscribe to a particular queue
        socket.on("queue:subscribe", async ({ queueId } = {}) => {
            try {
                if (!queueId) {
                    return socket.emit("queue:error", {
                        message: "Queue ID is required,"
                    });
                }
                const queue = await Queue.findById(queueId);
                if (!queue) {
                    return socket.emit("queue:error", {
                        message: "Queue not found",
                    });
                }
                const user = socket.data.user;
                // Check whether user owns the business
                const isOwner = await Business.exists({
                    _id: queue.business,
                    owner: user._id,
                });

                // Check whether customer has an active ticket 
                const hasTicket = await QueueTicket.exists({
                    queue: queueId,
                    customer: user._id,
                    isActive: true,
                });
                // if not a Owner or has no Ticket then..
                if (!isOwner && !hasTicket) {
                    return socket.emit("queue:error", {
                        message: "You are not authorized to view this queue",
                    });
                }

                const room = `queue:${queueId}`;

                await socket.join(room);
                socket.emit("queue:subscribed", {
                    success: true,
                    queueId,
                    message: "Successfully subscribed to queue updates",
                });
            } catch (error) {
                console.error("Queue subscription error:", error);

                socket.emit("queue:error", {
                    message: "Could not subscribe to queue",
                });
            }
        });
        // Unsubscribe from a queue
        socket.on("queue:unsubscribe",async({queueId}={})=>{
            if(!queueId) return ;

            await socket.leave(`queue:${queueId}`);
        });
        socket.on("disconnect",()=>{
            console.log(`Socket disconnected:${socket.id}`);
        });
    });
    return io;
};

export default initializeSocket;

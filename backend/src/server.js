import app from "./app.js";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import redis from "./config/redis.js";
import initializeSocket from "./config/socket.js";
import http from "node:http";




dotenv.config();


const PORT = process.env.PORT || 5000;

const startServer = async()=>{
    try{
        // connet database first
        await connectDB();
        await redis.connect();

        // Create HTTP server
        const server = http.createServer(app);

        // Initialize Socket.IO
        const io = initializeSocket(server);
        // make io accessible inside controller
        app.set("io",io);


        // start HTTP server
        server.listen(PORT,()=>{
            console.log(`QueueX server is running on port ${PORT}`);
            console.log("Socket.IO initialized");
        });

    }catch(error){
        console.log("Server startup failed:",error);
        process.exit(1);
    }
};
startServer();

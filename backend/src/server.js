import app from "./app.js";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import redis from "./config/redis.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async()=>{
    try{
        // connet database first
        await connectDB();
        await redis.connect();
        // start HTTP server
        app.listen(PORT,()=>{
            console.log(`QueueX server is running on port ${PORT}`)
        });

    }catch(error){
        console.log("Server startup failed:",error);
        process.exit(1);
    }
};
startServer();

import mongoose from "mongoose"
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

export const connectDB = async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("MongoDB connected")
    }catch(error){
        console.log("Error connecting to MongoDB:",error)
        process.exit(1);
    }
}
import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth.routes.js";
import BusinessRouter from "./routes/business.routes.js";
import ServiceRouter from "./routes/services.routes.js";
import QueueRouter from "./routes/queue.routes.js";
const app = express();
dotenv.config();

app.use(cors({
  origin:
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173",
  credentials: true,
}));

// Security middleware
app.use(helmet());


app.use(express.json());
app.use(cookieParser()); // to read cookies

//HTTP request logger
if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"))
}

// HEALTH check
app.get("/api/health",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"QueueX API is running ",
    })
})

app.use("/api/auth",authRouter);
app.use("/api/business",BusinessRouter);
app.use("/api/service", ServiceRouter);
app.use("/api/queues",QueueRouter)


export default app;

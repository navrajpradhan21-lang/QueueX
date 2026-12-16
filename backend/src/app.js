import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
import BusinessRouter from "./routes/business.routes.js";


const app = express();

// Security middleware
app.use(helmet());


app.use(express.json());
app.use(cookieParser()); // to read cookies

//HTTP request logger
if(process.env.NODE_ENV === "devlopmet"){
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



export default app;

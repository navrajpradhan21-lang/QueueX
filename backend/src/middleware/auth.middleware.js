import User from "../models/user.model.js";
import redis from "../config/redis.js";

const protect = async (req, res, next) => {
    try {
        //1. Get sessionID from cookies
        const sessionId = req.cookies?.session;
        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }
        // Check Redis session
        const sessionData = await redis.get(`session:${sessionId}`)
        if (!sessionData) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please login again",
            });
        }
        // 3. Extract user ID
        const { userData } = JSON.parse(sessionData);
        // 4. Find user in MongoDB
        const user = await User.findById(userData.userId);
        if (!user) {
            await redis.del(`session:${sessionId}`);

            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }
        // 5. Attach user to request
        req.user = user;
        req.sessionId = sessionId;

        // 6. Continue
        next();


    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

export default protect;

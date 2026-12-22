
import User from "../models/user.model.js";
import firebaseAuth from "../config/firebase.js";
import redis from "../config/redis.js";



export const login = async (req, res) => {
    try {
        const { idToken } = req.body ?? {};
        if (!idToken) {
            return res.status(400).json({
                success: false,
                message: "Firebase ID token required",
            });
        }
        // Verify FireBase Identity 
        const decodedToken = await firebaseAuth.verifyIdToken(idToken);

        // if (!decodedToken.email || !decodedToken.email_verified) {
        //     return res.status(403).json({
        //     success: false,
        //     message: "Verified email required",
        //     });
        // }
        let user = await User.findOne({ firebaseUid: decodedToken.uid })
        // Creating a new user
        if (!user) {
            user = await User.create({
                name: decodedToken.name || decodedToken.email || "",
                email: decodedToken.email || "",
                photoURL: decodedToken.picture || "",
                firebaseUid: decodedToken.uid
            })
        } else if (decodedToken.picture && user.photoURL !== decodedToken.picture) {
            user.photoURL = decodedToken.picture
            await user.save()
        }
        // creating a session id and cache using redis
        const sessionId = crypto.randomUUID();
        await redis.set(`session:${sessionId}`,JSON.stringify({
            userData: { userId: user._id },
            name:user.name,
            email:user.email,
            role:user.role
        }),"EX",7*24*60*60);

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production"
                ? "none"
                : "strict",
            maxAge: 1000 * 60 * 60 * 24 * 7,
        })

        return res.status(201).json({
            success: true,
            user
        });


    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: "Login Failed" })
    }
}

export const logout = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;
        if(sessionId){
            await redis.del(`session:${sessionId}`)
        }
        res.clearCookie("session", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production"
                ? "none"
                : "strict",
        });
        return res.status(200).json({
            success: true,
            message: "Logout Successfully"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "logout failed"
        })
    }
}

export const getCurrentUser = async (req, res) => {
    return res.status(200).json({ success: true, user: req.user });
}

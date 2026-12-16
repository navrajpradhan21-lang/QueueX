import express from "express";
import { login,logout } from "../controllers/auth.controller.js";
import protect from "../middleware/authorize.middleware.js";
import authorize from "../middleware/authorize.middleware.js";


const authRouter = express.Router();

authRouter.post('/login',login)
authRouter.post("/logout",protect,logout);

// Test RBAC routes
authRouter.get("/customer", protect, authorize("customer"), (req, res) => {
  res.json({
    success: true,
    message: "Customer access granted",
  });
});

authRouter.get("/owner", protect, authorize("owner"), (req, res) => {
  res.json({
    success: true,
    message: "Owner access granted",
  });
});

authRouter.get("/staff", protect, authorize("staff"), (req, res) => {
  res.json({
    success: true,
    message: "Staff access granted",
  });
});

export default authRouter;

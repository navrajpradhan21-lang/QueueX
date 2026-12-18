import express, { Router } from "express";
import protect from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import { createBusiness,getMyBusinesses,getAllBusinesses } from "../controllers/business.controller.js";

const BusinessRouter = express.Router();

// Any authenticated user can create a business
BusinessRouter.post("/create",protect,createBusiness);

// Only owners can view their businesses
BusinessRouter.get("/me",protect,authorize("owner"),getMyBusinesses);

//getting all the businesss 
BusinessRouter.get("/allbusinesses",getAllBusinesses)

export default BusinessRouter;

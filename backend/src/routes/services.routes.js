
import express from "express";

import protect from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import {
  createService,
  getBusinessServices,
  updateService,
  deleteService,
  getService,
} from "../controllers/service.controller.js";

const ServiceRouter = express.Router();

// Public: Get all active services of a business
ServiceRouter.get(
  "/business/:businessId",
  getBusinessServices
);

// Public: Get individual service
ServiceRouter.get(
  "/:serviceId",
  getService
);

// Owner: Create service
ServiceRouter.post(
  "/business/:businessId",
  protect,
  authorize("owner"),
  createService
);

// Owner: Update service
ServiceRouter.patch(
  "/business/:businessId/:serviceId",
  protect,
  authorize("owner"),
  updateService
);

// Owner: Delete service
ServiceRouter.delete(
  "/business/:businessId/:serviceId",
  protect,
  authorize("owner"),
  deleteService
);

export default ServiceRouter;

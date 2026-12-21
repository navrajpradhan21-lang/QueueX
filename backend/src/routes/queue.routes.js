import express from "express";

import protect from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import { createQueue,joinQueue,getBusinessQueues,getMyQueues } from "../controllers/queue.controller.js";

const QueueRouter = express.Router();

//Owner create a queue
QueueRouter.post("/create",protect,authorize("owner"),createQueue);


// Customer joins a queue

QueueRouter.post("/:queueId/join",protect,joinQueue);


// Customer: view active queues for a business

QueueRouter.get("/business/:businessId", getBusinessQueues);

// Owner can view all its queues

//GET /api/queues/my/:businessId
QueueRouter.get(
  "/my/:businessId",
  protect,
  authorize("owner"),
  getMyQueues
);
export default QueueRouter;


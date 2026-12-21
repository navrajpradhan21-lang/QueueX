import express from "express";

import protect from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import { createQueue,joinQueue,getBusinessQueues,getMyTickets,hideMyTicketHistory,clearMyTicketHistory,getMyQueues,getQueueCustomers,pauseQueue,resumeQueue,callNextCustomer,completeCurrentCustomer,cancelTicket } from "../controllers/queue.controller.js";

const QueueRouter = express.Router();

//Owner create a queue
QueueRouter.post("/create",protect,authorize("owner"),createQueue);


// Customer joins a queue

QueueRouter.post("/:queueId/join",protect,joinQueue);


// Customer: view active queues for a business

QueueRouter.get("/business/:businessId", getBusinessQueues);

// Customer: all personal queue tickets (active and history)
QueueRouter.get("/mine", protect, getMyTickets);
QueueRouter.delete("/mine/history", protect, clearMyTicketHistory);
QueueRouter.delete("/tickets/:ticketId/history", protect, hideMyTicketHistory);

// Owner can view all its queues

//GET /api/queues/my/:businessId
QueueRouter.get(
  "/my/:businessId",
  protect,
  authorize("owner"),
  getMyQueues
);

// Owner: current customers in one queue
QueueRouter.get(
  "/:queueId/customers",
  protect,
  authorize("owner"),
  getQueueCustomers
);

// Owner: queue lifecycle
QueueRouter.patch(
  "/:queueId/pause",
  protect,
  authorize("owner"),
  pauseQueue
);

QueueRouter.patch(
  "/:queueId/resume",
  protect,
  authorize("owner"),
  resumeQueue
);

QueueRouter.patch(
  "/:queueId/next",
  protect,
  authorize("owner"),
  callNextCustomer
);

QueueRouter.patch(
  "/:queueId/complete",
  protect,
  authorize("owner"),
  completeCurrentCustomer
);

// Customer: cancel their own waiting ticket
QueueRouter.patch(
  "/tickets/:ticketId/cancel",
  protect,
  cancelTicket
);



export default QueueRouter;


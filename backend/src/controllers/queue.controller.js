import Queue from "../models/queue.model.js";
import QueueTicket from "../models/queue.Ticket.model.js";
import Business from "../models/business.model.js";
import Service from "../models/services.model.js";
import mongoose from "mongoose";


// CREATE QUEUE (OWNER)
export const createQueue = async (req, res) => {
  try {
    const { businessId, serviceId, dateKey } = req.body;
    if (!businessId || !serviceId || !dateKey) {
      return res.status(400).json({
        success: false,
        message: "Business, service and date are required",
      });
    }
    if (
      !mongoose.isValidObjectId(businessId) ||
      !mongoose.isValidObjectId(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business or service ID",
      });
    }

    // Validate date format
    const parsedDate = new Date(`${dateKey}T00:00:00.000Z`);
    if (
      typeof dateKey !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== dateKey
    ) {
      return res.status(400).json({
        success: false,
        message: "Date must be in YYYY-MM-DD format",
      });
    }
    // Checking business ownership 
    const business = await Business.findOne({
      _id: businessId,
      owner: req.user._id,
      isActive: true,
    });
    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found or access denied",
      });
    }

    // Check that service belongs to this business
    const service = await Service.findOne({
      _id: serviceId,
      business: businessId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const queue = await Queue.create({
      business: businessId,
      service: serviceId,
      dateKey,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Queue created successfully",
      queue,
    });

  } catch (error) {
    // Unique index: one queue per service per day
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A queue already exists for this service on this date",
      });
    }
    console.error("Create queue error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create queue",
    });

  }
};

// GET ACTIVE QUEUES FOR A BUSINESS- CUSTOMER 
export const getBusinessQueues = async (req, res) => {
  try {
    const { businessId } = req.params;

    if (!mongoose.isValidObjectId(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    const queues = await Queue.find({
      business: businessId,
      status: "active",
    })
      .populate("service", "name description duration price")
      .populate("business", "name category address")
      .sort({ dateKey: 1 });

    return res.status(200).json({
      success: true,
      count: queues.length,
      queues,
    });
  } catch (error) {
    console.error("Get business queues error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch queues",
    });
  }
};

// GET ALL THE QUEUES FOR OWNERS BUSINESS
export const getMyQueues = async (req, res) => {
  try {
    const { businessId } = req.params;

    // type validation
    if (!mongoose.isValidObjectId(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    // Verify that this business belongs to the logged-in-owner
    const business = await Business.findOne({
      _id: businessId,
      owner: req.user._id,
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found"
      });
    }

    // Fetch every queue, reguardless of status is active or not
    const queues = await Queue.find({
      business: businessId,
    })
      .populate("service", "name description duration price")
      .sort({ createdAt: -1 });

    // get actual ticket counts for each queue
    const queuesWithStats = await Promise.all(
      queues.map(async (queue) => {
        const [waitingCount, servingCount, completedCount] =
          await Promise.all([
            QueueTicket.countDocuments({
              queue: queue._id,
              status: "waiting",
              isActive: true,
            }),
            QueueTicket.countDocuments({
              queue: queue._id,
              status: "serving",
              isActive: true,
            }),
            QueueTicket.countDocuments({
              queue: queue._id,
              status: "completed",
            }),
          ]);
        return {
          ...queue.toObject(),
          stats: {
            waitingCount,
            servingCount,
            completedCount,
          },
        };

      })
    );

    return res.status(200).json({
      success: true,
      count: queuesWithStats.length,
      queues: queuesWithStats,
    });

  } catch (error) {
    console.error("Get my queues error:",error);
    return res.status(500).json({
      success:false,
      message:"Failed to fetch queues",
    });

  }
};

// Joint Queue (CUSTOMER)
export const joinQueue = async (req, res) => {
  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    // Find and reserve the token atomically.
    // The returned document contains the token number
    // reserved for this customer.
    const queue = await Queue.findOneAndUpdate(
      {
        _id: queueId,
        status: "active",
      },
      {
        $inc: { nextTokenNumber: 1 },
      },
      {
        new: false,

      }
    );
    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found or is not accepting customers",
      });
    }

    // Check whether customer already has an active ticket
    const existingTicket = await QueueTicket.findOne({
      queue: queueId,
      customer: req.user._id,
      isActive: true,
    })

    if (existingTicket) {
      return res.status(409).json({
        success: false,
        message: "You have already joined this queue",
        ticket: existingTicket,
      });
    }
    // Create customer ticket 
    const ticket = await QueueTicket.create({
      queue: queue._id,
      business: queue.business,
      service: queue.service,
      customer: req.user._id,
      tokenNumber: queue.nextTokenNumber,
    });
    // Count customer currently waiting 
    const waitingCount = await QueueTicket.countDocuments({
      queue: queueId,
      status: "waiting",
    });
    // Get Socket.IO instance 
    const io = req.app.get("io");

    // BroadCast update to eveyone in this queue
    if(io){
      io.to(`queue:${queueId}`).emit("queue:updated", {
      queueId,
      event: "customer_joined",
      tokenNumber: ticket.tokenNumber,
      waitingCount,
    })
    }

    return res.status(201).json({
      success: true,
      message: "Successfully joined the queue",
      ticket,
    });

  } catch (error) {
    // Handles concurrent duplicate joins
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already joined this queue",
      });
    }
    console.error("Join queue error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to join queue",
    });
  }
};
  

const emitQueueUpdate = (req, queueId, event, extra = {}) => {
  const io = req.app.get("io");

  if (io) {
    io.to(`queue:${queueId}`).emit("queue:updated", {
      queueId,
      event,
      ...extra,
    });
  }
};

const getOwnedQueue = async (queueId, userId) => {
  if (!mongoose.isValidObjectId(queueId)) {
    return null;
  }

  return Queue.findOne({
    _id: queueId,
    createdBy: userId,
  });
};

// PAUSE QUEUE
export const pauseQueue = async (req, res) => {
  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    const queue = await Queue.findOneAndUpdate(
      {
        _id: queueId,
        createdBy: req.user._id,
        status: "active",
      },
      { $set: { status: "paused" } },
      { new: true }
    );

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Active queue not found",
      });
    }

    emitQueueUpdate(req, queueId, "queue_paused");

    return res.status(200).json({
      success: true,
      message: "Queue paused successfully",
      queue,
    });
  } catch (error) {
    console.error("Pause queue error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to pause queue",
    });
  }
};

// RESUME QUEUE
export const resumeQueue = async (req, res) => {
  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    const queue = await Queue.findOneAndUpdate(
      {
        _id: queueId,
        createdBy: req.user._id,
        status: "paused",
      },
      { $set: { status: "active" } },
      { new: true }
    );

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Paused queue not found",
      });
    }

    emitQueueUpdate(req, queueId, "queue_resumed");

    return res.status(200).json({
      success: true,
      message: "Queue resumed successfully",
      queue,
    });
  } catch (error) {
    console.error("Resume queue error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to resume queue",
    });
  }
};

// CALL NEXT CUSTOMER
export const callNextCustomer = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    let calledTicket = null;

    await session.withTransaction(async () => {
      const queue = await Queue.findOne({
        _id: queueId,
        createdBy: req.user._id,
        status: "active",
      }).session(session);

      if (!queue) {
        throw new Error("QUEUE_NOT_ACTIVE");
      }

      if (queue.servingTicket) {
        throw new Error("CUSTOMER_ALREADY_SERVING");
      }

      const ticket = await QueueTicket.findOneAndUpdate(
        {
          queue: queueId,
          status: "waiting",
          isActive: true,
        },
        {
          $set: { status: "serving" },
        },
        {
          new: true,
          sort: { tokenNumber: 1 },
          session,
        }
      );

      if (!ticket) {
        throw new Error("NO_WAITING_CUSTOMERS");
      }

      await Queue.updateOne(
        {
          _id: queueId,
          servingTicket: null,
        },
        {
          $set: {
            servingTicket: ticket._id,
            currentServingNumber: ticket.tokenNumber,
          },
        },
        { session }
      );

      calledTicket = ticket;
    });

    emitQueueUpdate(req, queueId, "customer_called", {
      tokenNumber: calledTicket.tokenNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Next customer called successfully",
      ticket: calledTicket,
    });
  } catch (error) {
    if (error.message === "QUEUE_NOT_ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Queue is paused, closed or unavailable",
      });
    }

    if (error.message === "CUSTOMER_ALREADY_SERVING") {
      return res.status(409).json({
        success: false,
        message: "Complete the current customer first",
      });
    }

    if (error.message === "NO_WAITING_CUSTOMERS") {
      return res.status(404).json({
        success: false,
        message: "No waiting customers",
      });
    }

    console.error("Call next customer error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to call next customer",
    });
  } finally {
    await session.endSession();
  }
};

// COMPLETE CURRENT CUSTOMER
export const completeCurrentCustomer = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    let completedTicket = null;

    await session.withTransaction(async () => {
      const queue = await Queue.findOne({
        _id: queueId,
        createdBy: req.user._id,
      }).session(session);

      if (!queue) {
        throw new Error("QUEUE_NOT_FOUND");
      }

      if (!queue.servingTicket) {
        throw new Error("NO_CUSTOMER_SERVING");
      }

      completedTicket = await QueueTicket.findOneAndUpdate(
        {
          _id: queue.servingTicket,
          queue: queueId,
          status: "serving",
          isActive: true,
        },
        {
          $set: {
            status: "completed",
            isActive: false,
            completedAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!completedTicket) {
        throw new Error("SERVING_TICKET_NOT_FOUND");
      }

      await Queue.updateOne(
        {
          _id: queueId,
          servingTicket: completedTicket._id,
        },
        {
          $set: { servingTicket: null },
        },
        { session }
      );
    });

    emitQueueUpdate(req, queueId, "customer_completed", {
      tokenNumber: completedTicket.tokenNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Customer completed successfully",
      ticket: completedTicket,
    });
  } catch (error) {
    if (error.message === "QUEUE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    if (
      error.message === "NO_CUSTOMER_SERVING" ||
      error.message === "SERVING_TICKET_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "No current customer to complete",
      });
    }

    console.error("Complete customer error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to complete customer",
    });
  } finally {
    await session.endSession();
  }
};

// CUSTOMER CANCELS THEIR OWN WAITING TICKET
export const cancelTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    if (!mongoose.isValidObjectId(ticketId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await QueueTicket.findOneAndUpdate(
      {
        _id: ticketId,
        customer: req.user._id,
        status: "waiting",
        isActive: true,
      },
      {
        $set: {
          status: "cancelled",
          isActive: false,
        },
      },
      { new: true }
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Waiting ticket not found or cannot be cancelled",
      });
    }

    emitQueueUpdate(req, ticket.queue.toString(), "ticket_cancelled", {
      tokenNumber: ticket.tokenNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Ticket cancelled successfully",
      ticket,
    });
  } catch (error) {
    console.error("Cancel ticket error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel ticket",
    });
  }
};

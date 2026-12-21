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

// GET THE SIGNED-IN CUSTOMER'S TICKETS
export const getMyTickets = async (req, res) => {
  try {
    const tickets = await QueueTicket.find({
      customer: req.user._id,
      hiddenFromCustomer: { $ne: true },
    })
      .sort({ joinedAt: -1 })
      .populate("business", "name address")
      .populate("service", "name duration price")
      .populate({
        path: "queue",
        select: "dateKey status currentServingNumber servingTicket",
        populate: {
          path: "servingTicket",
          select: "tokenNumber status",
        },
      })
      .lean();

    const ticketsWithPosition = await Promise.all(
      tickets.map(async (ticket) => {
        const currentServingToken =
          ticket.queue?.servingTicket?.tokenNumber ?? null;
        let peopleAhead = 0;

        if (ticket.isActive && ticket.status === "waiting" && ticket.queue) {
          const waitingAhead = await QueueTicket.countDocuments({
            queue: ticket.queue._id,
            status: "waiting",
            isActive: true,
            tokenNumber: { $lt: ticket.tokenNumber },
          });
          const servingAhead =
            currentServingToken !== null &&
            currentServingToken < ticket.tokenNumber
              ? 1
              : 0;
          peopleAhead = waitingAhead + servingAhead;
        }

        return {
          ...ticket,
          peopleAhead,
          currentServingToken,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: ticketsWithPosition.length,
      tickets: ticketsWithPosition,
    });
  } catch (error) {
    console.error("Get my tickets error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your queue tickets",
    });
  }
};

// HIDE ONE INACTIVE TICKET FROM THE CUSTOMER'S HISTORY
export const hideMyTicketHistory = async (req, res) => {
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
        isActive: false,
      },
      { $set: { hiddenFromCustomer: true } },
      { new: true }
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Past ticket not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket removed from your history",
    });
  } catch (error) {
    console.error("Hide ticket history error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove ticket from history",
    });
  }
};

// HIDE ALL INACTIVE TICKETS FROM THE CUSTOMER'S HISTORY
export const clearMyTicketHistory = async (req, res) => {
  try {
    const result = await QueueTicket.updateMany(
      {
        customer: req.user._id,
        isActive: false,
        hiddenFromCustomer: { $ne: true },
      },
      { $set: { hiddenFromCustomer: true } }
    );

    return res.status(200).json({
      success: true,
      message: "Queue history cleared",
      removedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Clear ticket history error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to clear queue history",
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
        const [waitingCount, servingCount, completedCount, cancelledCount] =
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
            QueueTicket.countDocuments({
              queue: queue._id,
              status: "cancelled",
            }),
          ]);
        return {
          ...queue.toObject(),
          stats: {
            waitingCount,
            servingCount,
            completedCount,
            cancelledCount,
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
  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    const queue = await Queue.findOne({
      _id: queueId,
      createdBy: req.user._id,
    });

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    if (queue.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Queue is paused, closed or unavailable",
      });
    }

    if (queue.servingTicket) {
      const reservedTicket = await QueueTicket.findOne({
        _id: queue.servingTicket,
        queue: queueId,
        isActive: true,
      });

      // Recover a reservation left between the queue update and ticket update.
      if (reservedTicket?.status === "waiting") {
        const recoveredTicket = await QueueTicket.findOneAndUpdate(
          {
            _id: reservedTicket._id,
            queue: queueId,
            status: "waiting",
            isActive: true,
          },
          { $set: { status: "serving" } },
          { new: true }
        );

        if (recoveredTicket) {
          emitQueueUpdate(req, queueId, "customer_called", {
            tokenNumber: recoveredTicket.tokenNumber,
          });

          return res.status(200).json({
            success: true,
            message: "Next customer called successfully",
            ticket: recoveredTicket,
          });
        }

        await Queue.updateOne(
          { _id: queueId, servingTicket: reservedTicket._id },
          { $set: { servingTicket: null, currentServingNumber: 0 } }
        );
      } else if (reservedTicket?.status === "serving") {
        return res.status(409).json({
          success: false,
          message: "Complete the current customer first",
        });
      } else {
        // Clear a pointer whose ticket is no longer active so the queue can proceed.
        await Queue.updateOne(
          { _id: queueId, servingTicket: queue.servingTicket },
          { $set: { servingTicket: null, currentServingNumber: 0 } }
        );
      }
    }

    const nextTicket = await QueueTicket.findOne({
      queue: queueId,
      status: "waiting",
      isActive: true,
    }).sort({ tokenNumber: 1 });

    if (!nextTicket) {
      return res.status(404).json({
        success: false,
        message: "No waiting customers",
      });
    }

    // Reserve the queue before changing the ticket. The conditional update
    // ensures concurrent requests can only reserve one serving ticket.
    const reservedQueue = await Queue.findOneAndUpdate(
      {
        _id: queueId,
        createdBy: req.user._id,
        status: "active",
        servingTicket: null,
      },
      {
        $set: {
          servingTicket: nextTicket._id,
          currentServingNumber: nextTicket.tokenNumber,
        },
      },
      { new: true }
    );

    if (!reservedQueue) {
      return res.status(409).json({
        success: false,
        message: "A customer is already being served. Refresh the queue and try again.",
      });
    }

    const calledTicket = await QueueTicket.findOneAndUpdate(
      {
        _id: nextTicket._id,
        queue: queueId,
        status: "waiting",
        isActive: true,
      },
      { $set: { status: "serving" } },
      { new: true }
    );

    if (!calledTicket) {
      await Queue.updateOne(
        { _id: queueId, servingTicket: nextTicket._id },
        { $set: { servingTicket: null, currentServingNumber: 0 } }
      );

      return res.status(409).json({
        success: false,
        message: "The next ticket changed. Refresh the queue and try again.",
      });
    }

    emitQueueUpdate(req, queueId, "customer_called", {
      tokenNumber: calledTicket.tokenNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Next customer called successfully",
      ticket: calledTicket,
    });
  } catch (error) {
    console.error("Call next customer error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to call next customer",
    });
  }
};

// COMPLETE CURRENT CUSTOMER
export const completeCurrentCustomer = async (req, res) => {
  try {
    const { queueId } = req.params;

    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    const queue = await Queue.findOne({
      _id: queueId,
      createdBy: req.user._id,
    });

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    if (!queue.servingTicket) {
      return res.status(404).json({
        success: false,
        message: "No current customer to complete",
      });
    }

    const completedTicket = await QueueTicket.findOneAndUpdate(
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
      { new: true }
    );

    if (!completedTicket) {
      return res.status(404).json({
        success: false,
        message: "No current customer to complete",
      });
    }

    await Queue.updateOne(
      {
        _id: queueId,
        createdBy: req.user._id,
        servingTicket: completedTicket._id,
      },
      { $set: { servingTicket: null } }
    );

    emitQueueUpdate(req, queueId, "customer_completed", {
      tokenNumber: completedTicket.tokenNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Customer completed successfully",
      ticket: completedTicket,
    });
  } catch (error) {
    console.error("Complete customer error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to complete customer",
    });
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



// GET CUSTOMERS FOR AN OWNER'S QUEUE
export const getQueueCustomers = async (req, res) => {
  try {
    const { queueId } = req.params;
    const { status = "active" } = req.query;

    // Validate queue ID
    if (!mongoose.isValidObjectId(queueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid queue ID",
      });
    }

    // Validate status filter
    const allowedStatuses = [
      "active",
      "waiting",
      "serving",
      "completed",
      "cancelled",
      "all",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter",
      });
    }

    // Verify queue belongs to a business owned by this user
    const queue = await Queue.findById(queueId)
      .populate("business", "name owner")
      .populate("service", "name duration price");

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    if (
      !queue.business ||
      queue.business.owner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these customers",
      });
    }

    // Build ticket filter
    const ticketFilter = { queue: queueId };

    if (status === "active") {
      ticketFilter.status = { $in: ["waiting", "serving"] };
      ticketFilter.isActive = true;
    } else if (status !== "all") {
      ticketFilter.status = status;
    }

    // Fetch customers and status counts
    const [customers, waitingCount, servingCount, completedCount, cancelledCount] =
      await Promise.all([
        QueueTicket.find(ticketFilter)
          .populate("customer", "name email photoURL")
          .select("tokenNumber status joinedAt completedAt customer")
          .sort({ tokenNumber: 1 })
          .lean(),

        QueueTicket.countDocuments({
          queue: queueId,
          status: "waiting",
          isActive: true,
        }),

        QueueTicket.countDocuments({
          queue: queueId,
          status: "serving",
          isActive: true,
        }),

        QueueTicket.countDocuments({
          queue: queueId,
          status: "completed",
        }),

        QueueTicket.countDocuments({
          queue: queueId,
          status: "cancelled",
        }),
      ]);

    return res.status(200).json({
      success: true,
      queue: {
        _id: queue._id,
        status: queue.status,
        dateKey: queue.dateKey,
        business: queue.business.name,
        service: queue.service,
        currentServingNumber: queue.currentServingNumber,
      },
      stats: {
        waitingCount,
        servingCount,
        completedCount,
        cancelledCount,
        total:
          waitingCount +
          servingCount +
          completedCount +
          cancelledCount,
      },
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get queue customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch queue customers",
    });
  }
};

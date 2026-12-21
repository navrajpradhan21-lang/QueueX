
import mongoose from "mongoose";

const queueTicketSchema = new mongoose.Schema(
  {
    queue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Queue",
      required: true,
    },

    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tokenNumber: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["waiting", "serving", "completed", "cancelled"],
      default: "waiting",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    hiddenFromCustomer: {
      type: Boolean,
      default: false,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// No duplicate token numbers in a queue
queueTicketSchema.index(
  { queue: 1, tokenNumber: 1 },
  { unique: true }
);

// A customer can have only one active ticket per queue
queueTicketSchema.index(
  { queue: 1, customer: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
  }
);

const QueueTicket = mongoose.model(
  "QueueTicket",
  queueTicketSchema
);

export default QueueTicket;

import Queue from "../models/queue.model.js";
import QueueTicket from "../models/queue.Ticket.model.js";
import Business from "../models/business.model.js";
import Service from "../models/services.model.js";


// CREATE QUEUE
export const createQueue = async(req,res)=>{
    try{
        const {businessId , serviceId , dataKey} = req.body;
        if(!businessId || !serviceId || !dataKey){
            return res.status(400).josn({
                success:false,
                message:"Business, service and data are required",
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
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
      return res.status(400).json({
        success: false,
        message: "Date must be in YYYY-MM-DD format",
      });
    }
    // Checking business ownership 
    const business = await Business.findOne({
        _id:businessId,
        owner:req.user.id,
        isActive:true,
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

    }catch(error){
    // Unique index: one queue per service per day
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A queue already exists for this service on this date",
      });
    }

        
    }
}
import mongoose from "mongoose";
import Service from "../models/services.model.js";
import Business from "../models/business.model.js";

// Create Service 
export const createService = async (req, res) => {
    try {
        const { businessId } = req.params;
        const { name, description, duration, price } = req.body;

        if (!name || duration == null || price == null) {
            return res.status(400).json({
                success: false,
                message: "Name Duration and price are required"
            });
        }
        if (
            !mongoose.isValidObjectId(businessId) ||
            !Number.isInteger(Number(duration)) ||
            Number(duration) < 5 ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID, duration or price",
            });
        }

        // Check business ownership
        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id,
            isActive: true,
        });

        const service = await Service.create({
            business: business._id,
            name,
            description,
            duration: Number(duration),
            price: Number(price),
        });
        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service,
        });

    } catch (error) {
        console.error("Create service:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create service",
        });
    }
}

// GET BUSINESS SERVICES
export const getBusinessServices = async (req, res) => {
  try {
    const { businessId } = req.params;

    if (!mongoose.isValidObjectId(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    const services = await Service.find({
      business: businessId,
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });

  } catch (error) {
    console.error("Get services:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch services",
    });
  }
};
// update

// UPDATE SERVICE
export const updateService = async (req, res) => {
  try {
    const { businessId, serviceId } = req.params;
    const { name, description, duration, price } = req.body;

    if (
      !mongoose.isValidObjectId(businessId) ||
      !mongoose.isValidObjectId(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business or service ID",
      });
    }

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid service name",
        });
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      updates.description = description;
    }

    if (duration !== undefined) {
      if (!Number.isInteger(Number(duration)) || Number(duration) < 5) {
        return res.status(400).json({
          success: false,
          message: "Duration must be at least 5 minutes",
        });
      }
      updates.duration = Number(duration);
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          success: false,
          message: "Price cannot be negative",
        });
      }
      updates.price = Number(price);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid updates provided",
      });
    }
    
    // Verify ownership through the associated business
    const business = await Business.findOne({
      _id: businessId,
      owner: req.user._id,
    });

    if (!business) {
      return res.status(403).json({
        success: false,
        message: "You don't own this business",
      });
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: serviceId,
        business: businessId,
        isActive: true,
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

   

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service,
    });

  } catch (error) {
    console.error("Update service:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update service",
    });
  }
};


// DELETE SERVICE (SOFT DELETE)
export const deleteService = async (req, res) => {
  try {
    const { businessId, serviceId } = req.params;

    if (
      !mongoose.isValidObjectId(businessId) ||
      !mongoose.isValidObjectId(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business or service ID",
      });
    }

    const business = await Business.findOne({
      _id: businessId,
      owner: req.user._id,
    });

    if (!business) {
      return res.status(403).json({
        success: false,
        message: "You don't own this business",
      });
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: serviceId,
        business: businessId,
        isActive: true,
      },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deactivated successfully",
    });

  } catch (error) {
    console.error("Delete service:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete service",
    });
  }
};


// GET SINGLE SERVICE

export const getService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    if (!mongoose.isValidObjectId(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });

  } catch (error) {
    console.error("Get service:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch service",
    });
  }
};
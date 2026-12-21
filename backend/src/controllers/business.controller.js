import Business from "../models/business.model.js";
import User from "../models/user.model.js";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

// Create Business
export const createBusiness = async (req, res) => {
    try {
        const { name, description, category, address, phone, openingHours } = req.body;

        // Validate required fields
        if (!name || !category || !address) {
            return res.status(400).json({
                success: false,
                message: "Name, category and address are required",
            });
        }

        // Generate unique slug
        const slug =
            `${name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-")}-${randomUUID().slice(0, 8)}`;
        // Why generate a slug?
        // A slug gives every business a readable URL identifier.
        // Create business
        const business = await Business.create({
            name,
            slug,
            description,
            category,
            address,
            phone,
            openingHours,
            owner: req.user._id,
        });

        // Promote user to owner
        await User.findByIdAndUpdate(req.user._id, {
            role: "owner",
        });

        return res.status(201).json({
            success: true,
            message: "Business created successfully",
            business,
        });

    } catch (error) {
        console.error("Create Business Error:", error)
        return res.status(500).json({
            success: false,
            message: "Failed to create business",
        });
    }
};

// Get my business
export const getMyBusinesses = async (req, res) => {
    try {
        const businesses = await Business.find({
            owner: req.user._id,
        })
        
        if (!businesses) {
            return res.status(404).json({
                success: false,
                message: "No businesses found"
            })
        }
        return res.status(200).json({
            success: true,
            count: businesses.length,
            businesses,
        });

    } catch (error) {
        console.error("Get businesses error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch businesses",
        });
    }
};

// Update business details owned by the signed-in user
export const updateBusiness = async (req, res) => {
    try {
        const { businessId } = req.params;
        if (!mongoose.isValidObjectId(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });
        }
        const fields = ["name", "category", "description", "address", "phone", "openingHours"];
        const updates = {};

        for (const field of fields) {
            if (typeof req.body?.[field] === "string") {
                updates[field] = req.body[field].trim();
            }
        }

        if (!updates.name || !updates.category || !updates.address) {
            return res.status(400).json({
                success: false,
                message: "Name, category and address are required",
            });
        }

        const business = await Business.findOneAndUpdate(
            { _id: businessId, owner: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Business settings saved",
            business,
        });
    } catch (error) {
        console.error("Update business error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update business settings",
        });
    }
};

// get all the businesss
export const getAllBusinesses = async(req,res)=>{
    try{
        const businesses = await Business.find({isActive:true})
        .select("name slug category description address phone")
        .sort({createdAt:-1});
        return res.status(200).json({
            success:true,
            count:businesses.length,
            businesses,
        });

    }catch(error){
        console.error("Get businesses error:",error);
        return res.status(500).json({
            success:false,
            message:"Failed to feetch businesses",
        });
    }
};

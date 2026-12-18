import mongoose from "mongoose";

const queueSchema = new mongoose.Schema(
    {
        business:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Business",
            required:"true",
        },
        services:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Service",
            required:true,
        },
        //Date of this queue: YYYY-MM-DD
        dateKey:{
            type:String,
            required: true,
        },

        status:{
            type:String,
            enum:["active","paused","closed"],
            default:"active",
        },
        // Next token number to assign
        nextTokenNumber:{
            type:Number,
            default: 1,
        },
        // Token currently being served
        currentServingNumber: {
            type: Number,
            default: 0,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
},{
    timestamps:true
});


queueSchema.index(
    {service:1,datakey:1},
    {unique:true}
);

const Queue = mongoose.model("Queue",queueSchema);

export default Queue;

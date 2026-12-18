import mongoose, { mongo } from "mongoose";

const businessSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },
    slug:{
        type:String,
        required:true,
        unique:true,

    },
    category:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        default:"",
    },
    address:{
      type: String,
      required: true,
    },
    phone:{
      type: String,
      default: "",

    },
    
    openingHours: {
      type: String,
      default: "9:00 am to 6:00 pm",
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    isActive:{
        type:Boolean,
        default:true
    }
},{
    timestamps:true,
});

const Business = mongoose.model("Business",businessSchema);

export default Business;
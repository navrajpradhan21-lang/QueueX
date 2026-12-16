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

const Bussiness = mongoose.model("Business",businessSchema);

export default Bussiness;
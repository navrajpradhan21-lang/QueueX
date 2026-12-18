import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    firebaseUid:{
        type:String,
        required: true,
        unique: true,
    },
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        lowercase:true,
        trim:true,
    },
    photoURL:{
        type:String,
        default:"",
    },
    role:{
        type:String,
        enum:["customer","owner","staff"],
        default:"customer"
    },
},{
    timestamps:true,
});
const User = mongoose.model("User",userSchema);

export default User;

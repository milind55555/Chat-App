import { generateToken } from "../lib/utils.js";
import User from "../models/User.js"
import bcrypt from "bcryptjs"
import cloudinary from "../lib/cloudinary.js";

//Signup a new user
export const signup = async(req,res)=>{
    const {fullname,email,password,bio} = req.body;

    try {
        if(!fullname || !email || !password || !bio){
            return res.json({
               success:false,
               message:"Missing details" 
            })

        }

            const user = await User.findOne({email})

            if(user){
                return res.json({
               success:false,
               message:"Account Already Exists" 
            }) 
            }

            const salt=await bcrypt.getSalt(10);
            const hashedPassword=await bcrypt.hash(password,salt);

            const newUser = await User.create({fullname,email,password:hashedPassword,bio})

            const token=generateToken(newUser._id)

            res.json({
                success:true,
                userData:newUser,token,
                message:"Account Created Successfully",
            })
        
    } catch (error) {
         res.json({
                success:false,
    
                message:error.message,
            })
    }
}

//Controller to login a user
export const login=async(req,res)=>{
   
    try {
       const {email,password} = req.body;
       const UserData=await User.findOne({email})

       const isPasswordCorrect = await bcrypt.compare(password,UserData.password)

       if(!isPasswordCorrect){
        return res.json({success:false,message:"invalid credentials"})
       }

       const token=generateToken(UserData._id)

       res.json({
        success:true,
        UserData,token,
        message:"Login successfully"
       })
    } catch (error) {
        res.json({
                success:false,
    
                message:error.message,
            })
    }
}

//Controller to check if user is authinticated
export const checkAuth=(req,res)=>{
    res.json({success:true,user:req.user});
}


//Controller to update user profile details
export const updateProfile=async(req,res)=>{
    try {
        const { profilePic , bio,fullname} =req.body;

        const userId=req.user._id;
        let updatedUser;
        if(!profilePic){
          updatedUser=  await User.findById(userId,{bio,fullname},{new :true})
        }else{
            const upload =await cloudinary.uploader.upload(profilePic);

            updatedUser = await User.findById(userId,{profilePic:upload.secure_url,bio,fullname},{new:true})
        }

        res.json({
            success:true,
            user:updatedUser
        })
    } catch (error) {
        res.json({
            success:false,
            user:error.message
        })
    }
}
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js"
import bcrypt from "bcryptjs"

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
        message:"Account created successfully"
       })
    } catch (error) {
        res.json({
                success:false,
    
                message:error.message,
            })
    }
}
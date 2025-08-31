import Message from "../models/message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import {io ,userSocketMap} from "../server.js";

//Get all user except logged in  user
export const getUserForSideBar=async()=>{
    try {
        const userId=req.user_id;
        const filteredUser =await User.find({_id:{$ne:userId}}).select("-password");

        //count no of message not seen 
        const unseenMessages={} 
        const promises=filteredUser.map(async(user)=>{
            const messages=await Message.find({senderId:user._id, receiverId: userId, seen:false})

            if(messages.length > 0){
                unseenMessages[user._id] = messages.length;
            }
        });
        await Promise.all(promises)
        res.json({
            success:true,
            users:filteredUser,unseenMessages
        })
    } catch (error) {
        console.log(error.message);
         res.json({
            success:false,
            users:error.message
        })
    }
}

//Get all messages from selected user
export  const getMessages=async(req,res)=>{
    try {
        const {id : selectedUserId }=req.params;
        const myId=req.user_id;

        const messages=await Message.find({
            $or:[
                {senderId:myId,receiverId:selectedUserId},
                {senderId:selectedUserId,receiverId:myId},
            ]
        })

        await Message.updateMany({senderId:selectedUserId,receiverId:myId},{seen:true});

        //emit new message to receiver socket
        const receiverSocketId = userSocketMap[receiverId];
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessage",newMessage)
        }
        res.json({
            success:true,
            messages
        })
    } catch (error) {
         console.log(error.message);
         res.json({
            success:false,
            users:error.message
        }) 
    }
}


//api to make message as seen using message id 
export const markMessageAsSeen=async(req,res)=>{
    try {
        const {id} = req.params;
        await Message.findByIdAndUpdate(id,{seen:true})
        res.json({
            success:true
        })
        
    } catch (error) {
         console.log(error.message);
         res.json({
            success:false,
            users:error.message
        }) 
    }
}

//send message to selected user
export const sendMessage = async(req,res)=>{
    try {
        const {text ,image}=req.body;
        const receiverId=req.params.id;
        const senderId=req.user._id;

        let imageURL ;
        if(image){
            const uploadResponse = await cloudinary.uploader.upload(image)
            imageURL=uploadResponse.secure_url

        }

        const newMessage=await Message.create({
            senderId,
            receiverId,
            text,
            image:imageURL
        })

        res.json({
            success:true,
            newMessage
        })

    } catch (error) {
         console.log(error.message);
         res.json({
            success:false,
            users:error.message
        }) 
    }
}
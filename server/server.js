import express from "express"
import "dotenv/config";
import cors from "cors"
import http from "http"
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import { Server} from "socket.io";



//Create express app and http server
const app=express()

const server=http.createServer(app)

//Initialize socket.io server
export const io=new Server(server,{
    cors:{origin:"*"}
})

//Store online user
export const userSocketMap={}; //{userid: socket id}

//Socket.io connection handler
io.on("connection",(socket)=>{
    const userId =socket.handshake.query.userId;

    console.log("User Connected",userId);
    if(userId){
        userSocketMap[userId]=socket.id;
    }

    //emit online user to all connected user
    io.emit("getOnlineUsers",Object.keys(userSocketMap))

    socket.on("disconnected",()=>{
        console.log("User Disconnected",userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers",Object.keys(userSocketMap))
        
    })

    
})

//Middleware setup
app.use(express.json({limit: "4mb"}));
app.use(cors());


//Route setUp
app.use("/api/status", (req,res)=>{
    res.send("Server is live")
})
app.use("/api/auth",userRouter)
app.use("/api/messages",messageRouter)




// Connect to MongoDB (don't let DB connectivity block local development)
const dbAvailable = await connectDB();
const PORT = process.env.PORT || 5000;

if (!dbAvailable) {
    console.warn("Warning: Database unavailable. The server will start but some features will not work until MongoDB is reachable.");
}

app.listen(PORT, () => {
    console.log("Server is running on PORT :" + PORT);
});


import { createContext, useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from 'react-hot-toast';
import { io } from "socket.io-client";

// Backend URL for API/socket connections (set in client .env as VITE_BACKEND_URL)
const backendUrl = import.meta.env.VITE_BACKEND_URL || "";
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider=({children})=>{
    const [token,setToken]=useState(localStorage.getItem("token"))
    const [authUser,setAuthUser]=useState(null);
    const [onlineUser,setOnlineUser]=useState([]);
    const [socket,setSocket]=useState(null);


    //Check if user is authenticated and if so,set user data and connect to user
    const checkAuth = async()=>{
        try {
           const {data} = await axios.get("/api/auth/check")
           if(data.success){
            setAuthUser(data.user)
            connectSocket(data.user)
           }
        } catch (error) {
            toast.error(error.message)
        }
    }

    //login function to handle user authentication and socket connection
    const login=async(state,credentials)=>{
        try {
            const {data}=await axios.post(`/api/auth/${state}`,credentials);
            if(data.success){
                    setAuthUser(data.userData)
                    connectSocket(data.userData)
                    axios.defaults.headers.common["token"]=data.token;
                    setToken(data.token)
                    localStorage.setItem("token",data.token)
                    toast.success(data.message)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }


    //logout function to handle user logout and socket disconnection

    const logout=()=>{
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        setOnlineUser([]);
        axios.defaults.headers.common["token"]=null;
        toast.success("Logout Successfully")
        if (socket && socket.disconnect) {
            socket.disconnect();
            setSocket(null);
        }
    }


    //Update profile handler to user profile updates
    const updateProfile=async(body)=>{
        try {
            const {data}=await axios.put("/api/auth/update-profile",body)
            if(data.success){
                setAuthUser(data.user)
                toast.success("Profile Updated Successfully")
            }
        } catch (error) {
            toast.error(error.message)
        }
    }


    //connect socket function to handle socket connection and online users updates
    const connectSocket=(userData)=>{
        if(!userData || socket?.connected) return;

        const newSocket = io(backendUrl,{
            query:{userId:userData._id}
        });
        newSocket.connect();
        setSocket(newSocket);

        newSocket.on("getOnlineUsers",(users)=>{
            setOnlineUser(users);
        })

    }

    useEffect(()=>{
        if(token){
            axios.defaults.headers.common["token"]=token;
        }
        checkAuth();
    },[])


    const value={
        axios,
        authUser,
        onlineUser,
        socket,
        login,
        logout,
        updateProfile
    }
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
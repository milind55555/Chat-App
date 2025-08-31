import { useContext } from "react";
import { createContext } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext=createContext()

export const ChatProvider=({children})=>{
    const [messages,setMessages]=useState([])
    const [users,setUsers]=useState([])
    const [selectedUser,setSelectedUser]=useState(null)
    const [unseenMessages,setUnseenMessages]=useState({})

    const {socket ,axios}=useContext(AuthContext);
    //function to get all user from sidebar
    const getUsers=async()=>{
        try {
         const {data}=   await axios.get("/api/messages/users")
         if(data.success){
            setUsers(data.users)
            setUnseenMessages(data.unseenMessages)
         }

        } catch (error) {
            toast.error(error.message)
        }
    }

    //function to get message from selected user
    const getMessages=async(user)=>{
        try {
          const {data}=  await axios.get(`/api/messages/${user_id}`);
          if(data.success){
            setMessages(data.messages)

          }

        } catch (error) {
            toast.error(error.message)
        }
    }

    //function to send message to selected user
    const sendMessage=async(messageData)=>{
        try {
          const {data}=  await axios.post(`/api/messages/send/${selectedUser._id}`,{message:messageData})
          if(data.success){
            sendMessage((prevMessages)=>[
                ...prevMessages,data.newMessage
            ])
          }else{
            toast.error(data.message)
          }
        } catch (error) {
            toast.error(error.message)
        }
    }

    //function to subscribe to message for selected user
    const subscribeToMessages=()=>{
        if(!socket) return;
        socket.on("newMessage",(newMessage)=>{
            if(selectedUser && newMessage.senderId===selectedUser._id){
                newMessage.seen=true;
                setMessages((prevMessages)=>[...prevMessages,newMessage]);
                axios.put(`/api/messages/mark/${newMessage._id}`);
            }else{
                setUnseenMessages((prevUnseenMessages)=>({
                    ...prevUnseenMessages,
                    [newMessage.senderId]:(prevUnseenMessages[newMessage.senderId] || 0)+1
                }))
            }
               
        })
    }

    const value = {

    }


    return (<ChatContext.Provider value={value}>
        {children}
    </ChatContext.Provider>)
}
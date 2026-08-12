import { User } from "../models/todos/user.models.js";
import jwt from "jsonwebtoken";

export const verifyJWT = async (req , res ,next)=>{
try {
    
        const token = req.cookies.accessToken || req.header("Authorization").replace("Bearer" , "")
    
        if(!token){
            throw new Error("Unauthorize request");
            
        }
    
       const decodeToken =  jwt.verify(token , process.env.ACCESS_TOKEN_SECERET)
    
       const user = await User.findById(decodeToken._id).select("-password -refershToken")
        if(!user){
            throw new Error("Invalid token access");
            
        }
        req.user = user
        next()
} catch (error) {
    console.log(error , "logout middleware error")
    throw error;
}
}
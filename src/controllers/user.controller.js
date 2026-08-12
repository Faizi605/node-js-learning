import { User } from "../models/todos/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from 'jsonwebtoken'


const generateAccessAndRefreshToken = async (userId) => {
    
    const user = await User.findById(userId)
    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    user.refershToken= refreshToken
    await user.save({validateBeforeSave:false})

    return {accessToken,refreshToken}
}

const registerUser = async (req,res)=> {
    try {
        const {username , email , password}  = req.body;
        console.log(email , username , password);
        

        if([username,email, password].some((fields)=> fields.trim()=== "")){
            throw new Error("All the fields are required");
            
        }

        const existinguser = await User.findOne({email})
        if(existinguser){
            throw new Error("User is already exist ")
        }

        const user =  await User.create({
            username,
            email,
            password,
        })

        const createdUser = await User.findById(user._id).select("-password -refershToken")
        if(!createdUser){
            throw new Error("Something went wrong while creating the user");
            
        }
        return res.status(201).json(
            new ApiResponse(200, createdUser, "User register successfully")
        )

    } catch (error) {
        console.log(error , "register error")
        throw error
    }
}
const loginUser = async (req,res)=> {
    try {
       const {email , password, username} = req.body;
        // check validation
        if(!(email || !username)){
            throw new ApiError(400 , "email or username is required")
        }
            // find user exist or not useing username or eamil or both
        const user = await User.findOne({
            $or : [{username},{email}]
        })

         if(!user){
            throw new Error("User is not  exist ")
        }

       const isPasswordValid = await user.isPasswordCorrect(password)
       if(!isPasswordValid){
        throw new Error("Password is incorrect")
       }
        
       const {accessToken , refreshToken} = await generateAccessAndRefreshToken(user._id)

        const loggedInUser = await User.findById(user._id).select("-password -refershToken")
      const options = {
        httpOnly : true,
        secure : true
      }
        return res.status(200).cookie("accessToken",accessToken,options).cookie("refreshToken",refreshToken,options).json(
            new ApiResponse(200, {loggedInUser,accessToken,refreshToken}, "User login successfully")
        )

    } catch (error) {
        console.log(error , "login error")
        throw error
    }
}

const logoutUser = async (req, res)=>{
    try {
        await User.findByIdAndUpdate(
            req.user._id,
            {
            $unset:{
                refershToken:1
            }
        },
        {
            new:true
        }

    )
     const options = {
        httpOnly : true,
        secure : true
      }
     res.status(200)
     .clearCookie("accessToken",options)
     .clearCookie("refreshToken",options)
     .json( new ApiResponse(200 , {} , "user logged out successfully"))
    } catch (error) {
        
    }
}
const refreshAccessToken  = async (req , res)=>{
    try {
        // destructure the token form cookie of body 
        const token = req.cookies.accessToken || req.body.accessToken;
        if (token) {
            throw new Error("Unauthorize request");
            
            
        }
// then verify the token with token and refresh token seceret key 
        const decodeToken = jwt.verify(token , process.env.REFRESH_TOKEN_SECERET)
        // find the user by decoded token id 
        const user = await User.findById(decodeToken._id)
        if (!user) {
            throw new Error("Invalid token access");
            
            
        }
        // compare the token and user token if not throw the error
        if(token !== user?.refershToken){
            throw new Error("refresh token is expired");
            
        }
        // generate the tokens with this methode define at the starting of ther file

        const {accessToken , refreshToken} = generateAccessAndRefreshToken(user._id)
        // then set option and set cookies 
         const options = {
        httpOnly : true,
        secure : true
      }
     res.status(200)
     .cookie("accessToken",accessToken,options)
     .cookie("refreshToken",refreshToken,options)
     .json( new ApiResponse(200 , {refreshToken , accessToken} , "token refreshed successfully"))

    } catch (error) {
         console.log(error , "error while refreshin the token");
    throw error
    
    }
}

const changePassword = async(req,res)=>{

   try {
     // destructure the fields of password
     const {oldPassword ,newPassword } = req.body
 
     if (!oldPassword || !newPassword) {
         throw new Error("Fileds are required");
         
     }
     // find user by req user id 
     const user = await User.findById(req.user?._id)
     // compare the oldpassword with password it in matched or not 
     const isPasswordCorrect = await isPasswordCorrect(oldPassword)
     // if not throw error 
     if(!isPasswordCorrect){
         throw new Error("invalid password");
         
     }
     // then update the user model password with new password
     user.password = newPassword
     // then save and do not validate other fields
     await user.save({validateBeforeSave:false})
 
     // send the response 
     return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"))
   } catch (error) {
    console.log(error , "error while changing the password");
    throw error
    
    
   }
}

const updateDetails = async ()=>{
    try {
        // destructure the fileds to update
        const {email} = req.body
        if(!email){
            throw new Error("Email field is required");
            
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set:{
                    email:email
                }
            },
            {
                new:true
            }
        ).select("-password")
         return res.status(200)
            .json(200, user, "Account detais updated successfully")

    } catch (error) {
         console.log(error , "error while updating the details");
    throw error
    
    }
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password -refershToken")
        
        if (!users || users.length === 0) {
            throw new Error("No users found")
        }

        return res.status(200).json(
            new ApiResponse(200, users, "All users fetched successfully")
        )
    } catch (error) {
        console.log(error, "error while fetching all users")
        throw error
    }
}

export {registerUser
    ,loginUser,
    logoutUser,
    refreshAccessToken,
    changePassword,
    updateDetails,
    getAllUsers,
}
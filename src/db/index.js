import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";


const dbConnect = async () => {
    try {
        const dbConnection  =  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(dbConnection.connection.host , "db connect successfully");
        

    } catch (error) {
        console.log(error, "db connection error")
        throw error
        
    }
}
export {dbConnect}
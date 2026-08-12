import mongoose from "mongoose";

const hopitalSchema = new mongoose.Schema({},{timestamps:true})

export const Hospital= mongoose.model("Hospital",hopitalSchema)
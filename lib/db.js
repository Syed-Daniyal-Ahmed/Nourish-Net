// lib/db.js
import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable")
}

export const dbConnect = async () => {
  if (mongoose.connection.readyState >= 1) return
  
  if (!global.mongoose) {
    global.mongoose = await mongoose.connect(MONGODB_URI)
  }
  return global.mongoose
}
import mongoose from "mongoose"
import { DB_NAME } from "../constants.js"

const connectDB = async () =>{
    try{
        await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`)
        console.log("✅ MongoDB connected");
        // console.log(`\n MongoDB connected ! DB host : ${connectionInstance.connection.host}`)

    }catch(error){
        console.log("MongoDB Connection Error", error);
        process.exit(1);
    }
}

export default connectDB
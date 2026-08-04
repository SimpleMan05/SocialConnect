import dotenv from "dotenv"
import {app} from "./app.js";
import connectDB from "./db/index.js";

// dotenv.config({
//     path: "./.env"
// });

import path from "path"
import { fileURLToPath } from 'url'

// resolve .env relative to this file to avoid issues when cwd differs
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({
    path: path.resolve(__dirname, '../.env'),
});

const PORT = process.env.PORT || 8000;

connectDB()
        .then(()=>{
            app.listen(PORT, () => {
                console.log(`Server is running on ${PORT}`);
            });
        })
        .catch((err)=>{
            console.log("MongoDB connection err", err)
        })



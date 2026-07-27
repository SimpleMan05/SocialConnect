import {v2 as cloudinary} from 'cloudinary';
import fs from 'node:fs';
import "dotenv/config";

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath)=>{
    try{
        if(!localFilePath) return null;

        const response = await cloudinary.uploader.upload(
            localFilePath, {resource_type: "auto"}
        );

        console.log('File uploaded on Cloudinary. file src: ' + response.url);

        //once uploaded, we would delete the file from the server
        fs.unlinkSync(localFilePath);

        return response;

    }catch(error){
        console.log('Cloudinary Errors : ' , error)
        fs.unlinkSync(localFilePath);
        return null;
    }
}

//delete from cloudinary
const deleteFromCloudinary = async (publicId) => {
    try{
        const result = await cloudinary.uploader.destory(publicId);
        console.log('deleted from Cloudinary with PublicID: ', publicId);

    }catch(error){
        console.log('Error deleting from Cloudinary', error)
        return null;
    }
}

export {uploadOnCloudinary,deleteFromCloudinary};
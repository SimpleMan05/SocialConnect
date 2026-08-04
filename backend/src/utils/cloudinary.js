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

//helper function to extract publicId from cloudinary url
const getPublicIdFromUrl = (url) => {
    if (!url) 
        return null;

    const afterUpload = url.split("/upload/")[1];

    if (!afterUpload) 
        return null;

    const withoutVersion = afterUpload.replace(/^v\d+\//, "");

    return withoutVersion.substring(0, withoutVersion.lastIndexOf("."));
}

//delete from cloudinary
const deleteFromCloudinary = async (publicId,resourceType = "image") => {
    try{
        const result = await cloudinary.uploader.destroy(publicId, {resource_type: resourceType});
        console.log('deleted from Cloudinary with PublicID: ', publicId);
        return result;

    }catch(error){
        console.log('Error deleting from Cloudinary', error)
        return null;
    }
}

export {uploadOnCloudinary,deleteFromCloudinary, getPublicIdFromUrl};
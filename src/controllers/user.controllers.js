import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {User} from "../models/user.models.js" 
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";

const registerUser = asyncHandler(async (req,res) => {

    if (!req.body || Object.keys(req.body).length === 0) {
        throw new ApiError(400, "Request body is required");
    }

    const{ fullName, email, username, password} = req.body;

    //validations
    if(
        [fullName,username,email,password].some((field) => field?.trim() === "")
    ){
        throw new ApiError(400, "All fields are required")
    }

    //check is user already exists
    const existedUser = await User.findOne({
        $or: [{username},{email}]
    })

    if(existedUser){
        throw new ApiError(409, "User with email or username already exists");
    }

    //extract path of files
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    const coverLocalPath = req.files?.coverImage?.[0]?.path

    if(!avatarLocalPath){
        throw new ApiError(400, "Avatar file is missing")
    }

    //upload on Cloudinary
    // const avatar = await uploadOnCloudinary(avatarLocalPath);
    
    let avatar;
    try{
        avatar = await uploadOnCloudinary(avatarLocalPath);
        console.log("uploaded avataar", avatar)
    
    }catch(error){
        console.log("error uploading avatar", error)
        throw new ApiError(500,"Failed to upload avatar");

    }

    let coverImage;
    try{
        coverImage = await uploadOnCloudinary(coverLocalPath);
        console.log("uploaded cover image", coverImage)
    
    }catch(error){
        console.log("error uploading cover image", error)
        throw new ApiError(500,"Failed to upload cover image");
    }

    //store in MongoDB
    try{  

        const user = await User.create({
            fullname:fullName,
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email:email,
            password:password,
            username: username.toLowerCase()
        });

        //check if user has been created in db
        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken "
        )

        if(!createdUser){
            throw new ApiError(500, "Something went wrong while registering a User");
        }

        return res
                .status(201)
                .json(new ApiResponse(201, createdUser, "User created Successfully"));

    }catch(error){

        console.log("User Creation Failed")
        if(avatar){
            await deleteFromCloudinary(avatar.public_id);
            console.log('avatar image deleted');
        }

        if(coverImage){
            await deleteFromCloudinary(avatar.public_id);
            console.log('cover image deleted');
        }

        throw new ApiError(500, "Something went wrong while registering a User & Images were Deleted");
    }

});

export {
    registerUser
};
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {User} from "../models/user.models.js" 
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken"
import mongoose from "mongoose";

const generateAccessandRefreshToken = async (userId) => {
    try{    
        const user = await User.findById(userId);

        if(!user){
            return new ApiError(400, "user with given userId doesn't exists");
        }

        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        
        user.refreshToken = refreshToken
        await user.save({validateBeforeSave:false})
        return {accessToken,refreshToken}
    }catch(error){
        throw new ApiError(500, ",Something went wrong while generating access & refresh token")
    }
};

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
            await deleteFromCloudinary(coverImage.public_id);
            console.log('cover image deleted');
        }

        throw new ApiError(500, "Something went wrong while registering a User & Images were Deleted");
    }

});

const loginUser = asyncHandler( async (req,res) => {
    //get data from body
    const {email, username, password} = req.body

    //validation
    if(!username) throw new ApiError(400, "username is Required");
    if(!email) throw new ApiError(400, "email is required")
    
    //check if user exists
    const user = await User.findOne({
        $or: [{username},{email}]
    })

    if(!user){
        throw new ApiError(404, "User not Found");
    }

    //validate password
    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid)throw new ApiError(401,"invalid password");

    const {accessToken,refreshToken} = await generateAccessandRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if(!loggedInUser) throw new ApiError(404, "User not found after login");

    //sending cookie 
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(new ApiResponse(200, {user:loggedInUser,accessToken,refreshToken}, "User Logged in Successfully"))
});

const refreshAccessToken = asyncHandler(async (req,res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!incomingRefreshToken){
        throw new ApiError(401, "Refresh token is required")
    }

    try{
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )

        const user = await User.findById(decodedToken?._id)

        if(!user){
            throw new ApiError(401, "Invalid Refresh Token");
        }

        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiError(401, "Invalid Refresh token")
        }

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        }

        const {accessToken, refreshToken:newRefreshToken} = await generateAccessandRefreshToken(user._id)

        return res
                .status(200)
                .cookie("accessToken",accessToken,options)
                .cookie("refreshToken",newRefreshToken,options)
                .json(
                    new ApiResponse(
                        200,
                        {
                            accessToken, refreshToken:newRefreshToken
                        },
                        "Access token refreshed successfully"
                    )
                );
    }catch(error){
        throw new ApiError(500, "Something went wrong while refreshing access token")

    }
});

const logoutUser = asyncHandler(async (req,res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken: undefined,
            }
        },
        {new:true}
    )

    const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        }

    return res
            .status(200)
            .clearCookie("accessToken", options)
            .clearCookie("refreshToken",options)
            .json(new ApiResponse(200, {}, "User logged out successfully"));
});

const changeCurrentPassword = asyncHandler(async (req,res) => {
    const {oldPassword, newPassword} = req.body

    const user = await User.findById(req.user?._id)

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordValid){
        throw new ApiError(401, "Old password is Incorrect");
    }

    user.password = newPassword;

    await user.save({validateBeforeSave: false})

    return res
            .status(200)
            .json(new ApiResponse(200,{},"password changed successfully"));

});

const getCurrentUser = asyncHandler(async (req,res) => {

    return res
            .status(200)
            .json(new ApiResponse(200, req.user, "Current user details"));
    
});

const updateAccountDetails = asyncHandler(async (req,res) => {

    const {fullname, email} = req.body

    if(!fullname || !email){
        throw new ApiError(401, "Fullname and Email are required")
    }

    const user = User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullname,
                email:email
            }
        },
        {new:true}
    ).select("-password -refreshToken")

    return res
            .status(200)
            .json(new ApiResponse(200,user, "account details updated successfully!"));
 
});

const updateUserAvatar = asyncHandler(async (req,res) => {
    const avatarLocalPath = req.file?.path

    if(!avatarLocalPath){
        throw new ApiError(400, "file is required");
    }

    const avatarNew = await uploadOnCloudinary(avatarLocalPath)

    if(!avatarNew.url){
        throw new ApiError(500, "Something went wrong while uploading avatar")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar: avatarNew.url
            }
        },
        {new : true}
    ).select("-password -refreshToken")

    return res
            .status(200)
            .json(new ApiResponse(200,user,"Avatar updated successfully"))   
});

const updateUserCoverImage = asyncHandler(async (req,res) => {

    const coverLocalPath = req.file?.path

    if(!coverLocalPath){
        throw new ApiError(400, "file is required");
    }

    const coverNew = await uploadOnCloudinary(coverLocalPath)

    if(!coverNew.url){
        throw new ApiError(500, "Something went wrong while uploading cover Image")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                coverImage: coverNew.url
            }
        },
        {new : true}
    ).select("-password -refreshToken")

    return res
            .status(200)
            .json(new ApiResponse(200,user,"cover Image updated successfully"))   
});

const getUserChannelProfile = asyncHandler(async (req,res)=>{
    const {username} = req.params

    if(!username?.trim()){
        throw new ApiError(400,"username is required")
    }

    //mongoDB aggregation pipelines
    const channel = await User.aggregate(
        [
            {
                $match:{
                    username: username?.toLowerCase()
                }
            },
            {
                $lookup:{
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "channel",
                    as: "subscribers"
                }
            },
            {
                $lookup:{
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: 'subscribers',
                    as: "subscribedTo"
                }
            },
            {
                $addFields: {
                    subscribersCount: {
                        $size: "$subscribers"
                    },
                    channelsSubscribedTocount:{
                        $size: "$subscribedTo"
                    },
                    isSubscribed:{
                        $cond:{
                            if: {$in: [req.user?._id, "$subscribers.subscriber"]},
                        }
                    } 
                }
            },
            {
                //project only the necessary data
                $project:{
                    _id:1,
                    fullname:1,
                    username:1,
                    avatar:1,
                    subscribersCount:1,
                    channelsSubscribedTocount:1,
                    isSubscribed:1,
                    coverImage:1,
                    email:1
                }
            }
        ]
    )

    if(!channel?.length){
        throw new ApiError(404,"Channel not found")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, channel[0], "channel profile fetched successfully")
    )
});

const getWatchHistory = asyncHandler(async (req,res) => {
    const user = await User.aggregate([
        {
            $match:{
                _id: new mongoose.Types.ObjectId(req.user?._id)
            }
        },
        {
            $lookup:{
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline:[
                    {
                        $lookup:{
                            from:"users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname: 1,
                                        username: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{
                            owner:{
                                $first: "$owner"
                            }
                        }
                    }
                ]
            }
        },
        {

        }
    ]);

    return res
            .status(200)
            .json(new ApiResponse(200, user[0]?.watchHistory, "watch history fetched successfully"))
});

export {
    registerUser, 
    loginUser,
    refreshAccessToken,
    logoutUser,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
};
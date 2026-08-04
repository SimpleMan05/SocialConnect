import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.models.js"
import {User} from "../models/user.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary, deleteFromCloudinary, getPublicIdFromUrl} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query

    const filter = {isPublished: true}

    //validation
    if (userId) {
        if (!isValidObjectId(userId)) {
            throw new ApiError(400, "Invalid userId")
        }
        filter.owner = new mongoose.Types.ObjectId(userId)
    }

    //creation of filter object based on category and query
    if (category) {
        filter.category = category
    }

    if (query) {
        filter.$or = [
            {title: {$regex: query, $options: "i"}},
            {description: {$regex: query, $options: "i"}}
        ]
    }

    const sortStage = {[sortBy]: sortType === "asc" ? 1 : -1}

    const videos = await Video.aggregate([
        {$match: filter},
        {$sort: sortStage},
        {$skip: (Number(page) - 1) * Number(limit)},
        {$limit: Number(limit)},
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {$project: 
                        {
                            fullname: 1, 
                            username: 1, 
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {$addFields: {
            owner: 
                {$first: "$owner"}
            }
        }
    ])

    const totalVideos = await Video.countDocuments(filter)

    return res
        .status(200)
        .json(new ApiResponse(200, {
            videos,
            totalVideos,
            page: Number(page),
            totalPages: Math.ceil(totalVideos / Number(limit))
        }, "Videos fetched successfully"))
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body

    if (!title?.trim() || !description?.trim()) {
        throw new ApiError(400, "Title and description are required")
    }

    const videoFileLocalPath = req.files?.videoFile?.[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path

    if (!videoFileLocalPath) {
        throw new ApiError(400, "Video file is required")
    }
    if (!thumbnailLocalPath) {
        throw new ApiError(400, "Thumbnail is required")
    }

    const videoFile = await uploadOnCloudinary(videoFileLocalPath)
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)

    if (!videoFile) {
        throw new ApiError(500, "Error uploading video file")
    }
    if (!thumbnail) {
        throw new ApiError(500, "Error uploading thumbnail")
    }

    const video = await Video.create({
        videoFile: videoFile.url,
        thumbnail: thumbnail.url,
        title,
        description,
        category: category || undefined,
        duration: videoFile.duration || 0,
        owner: req.user._id
    })

    return res
        .status(201)
        .json(new ApiResponse(201, video, "Video published successfully"))
});

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }

    const video = await Video.findById(videoId).populate("owner", "fullname username avatar")

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    video.views += 1
    await video.save({validateBeforeSave: false})

    if (req.user) {
        await req.user.updateOne({$addToSet: {watchHistory: video._id}})
    }

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Video fetched successfully"))
});

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to delete this video")
    }

    const videoPublicId = getPublicIdFromUrl(video.videoFile)
    const thumbnailPublicId = getPublicIdFromUrl(video.thumbnail)

    if (videoPublicId) {
        await deleteFromCloudinary(videoPublicId, "video")
    }
    if (thumbnailPublicId) {
        await deleteFromCloudinary(thumbnailPublicId, "image")
    }

    await Video.findByIdAndDelete(videoId)

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Video deleted successfully"))
});

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const {title, description, category} = req.body

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to update this video")
    }

    const thumbnailLocalPath = req.file?.path
    let thumbnail

    if (thumbnailLocalPath) {
        thumbnail = await uploadOnCloudinary(thumbnailLocalPath)
        if (!thumbnail) {
            throw new ApiError(500, "Error uploading thumbnail")
        }
    }

    const updatedVideo = await Video.findByIdAndUpdate(
        videoId,
        {
            $set: {
                title: title ?? video.title,
                description: description ?? video.description,
                category: category ?? video.category,
                ...(thumbnail && {thumbnail: thumbnail.url})
            }
        },
        {new: true}
    )

    return res
        .status(200)
        .json(new ApiResponse(200, updatedVideo, "Video updated successfully"))
});

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to modify this video")
    }

    video.isPublished = !video.isPublished
    await video.save()

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Publish status toggled successfully"))

});

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}
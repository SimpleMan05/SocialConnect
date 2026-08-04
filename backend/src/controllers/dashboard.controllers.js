import mongoose from "mongoose"
import {Video} from "../models/video.models.js"
import {Subscription} from "../models/subscription.models.js"
import {Like} from "../models/like.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {
    //Get the channel stats like total video views, total subscribers, total videos, total likes etc.
    const channelId = req.user._id

    const videoStats = await Video.aggregate([
        {$match: {owner: new mongoose.Types.ObjectId(channelId)}},
        {
            $group: {
                _id: null,
                totalVideos: {$sum: 1},
                totalViews: {$sum: "$views"},
                totalVideoLikes: {$sum: "$likesCount"}
            }
        }
    ])

    const totalSubscribers = await Subscription.countDocuments({channel: channelId})

    const stats = {
        totalVideos: videoStats[0]?.totalVideos || 0,
        totalViews: videoStats[0]?.totalViews || 0,
        totalVideoLikes: videoStats[0]?.totalVideoLikes || 0,
        totalSubscribers
    }

    return res
        .status(200)
        .json(new ApiResponse(200, stats, "Channel stats fetched successfully"))
});

const getChannelVideos = asyncHandler(async (req, res) => {
    //Get all the videos uploaded by the channel
    const videos = await Video.find({owner: req.user._id}).sort({createdAt: -1})

    return res
        .status(200)
        .json(new ApiResponse(200, videos, "Channel videos fetched successfully"))
})

export {
    getChannelStats, 
    getChannelVideos
}
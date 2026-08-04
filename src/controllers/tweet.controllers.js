import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.models.js"
import {User} from "../models/user.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    
    const {content, category} = req.body

    if (!content?.trim()) {
        throw new ApiError(400, "Content is required")
    }

    const tweet = await Tweet.create({
        content,
        category: category || undefined,
        owner: req.user._id
    })

    return res
        .status(201)
        .json(new ApiResponse(201, tweet, "Tweet posted successfully"))
});

const getAllTweets = asyncHandler(async (req, res) => {

    const {page = 1, limit = 10, category, sortBy = "createdAt"} = req.query

    const filter = {}

    if (category) 
        filter.category = category

    const sortStage = sortBy === "likes" ? {likesCount: -1} : {createdAt: -1}

    const tweets = await Tweet.aggregate([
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
                    {
                        $project: {
                            fullname: 1, 
                            username: 1, 
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: 
                {
                    owner: {$first: "$owner"}
                }
        }
    ])

    const totalTweets = await Tweet.countDocuments(filter)

    return res
        .status(200)
        .json(new ApiResponse(200, {
            tweets,
            totalTweets,
            page: Number(page),
            totalPages: Math.ceil(totalTweets / Number(limit))
        }, "Tweets fetched successfully"))
});

const getUserTweets = asyncHandler(async (req, res) => {
    
    const {userId} = req.params

    if (!isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid userId")
    }

    const tweets = await Tweet.find({owner: userId}).sort({createdAt: -1})

    return res
        .status(200)
        .json(new ApiResponse(200, tweets, "User tweets fetched successfully"))
});

const updateTweet = asyncHandler(async (req, res) => {
    
    const {tweetId} = req.params
    const {content} = req.body

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId")
    }

    if (!content?.trim()) {
        throw new ApiError(400, "Content is required")
    }

    const tweet = await Tweet.findById(tweetId)

    if (!tweet) {
        throw new ApiError(404, "Tweet not found")
    }

    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to edit this tweet")
    }

    tweet.content = content
    await tweet.save()

    return res
        .status(200)
        .json(new ApiResponse(200, tweet, "Tweet updated successfully"))
});

const deleteTweet = asyncHandler(async (req, res) => {
    
    const {tweetId} = req.params

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId")
    }

    const tweet = await Tweet.findById(tweetId)

    if (!tweet) {
        throw new ApiError(404, "Tweet not found")
    }

    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to delete this tweet")
    }

    await Tweet.findByIdAndDelete(tweetId)

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Tweet deleted successfully"))
});

export {
    createTweet,
    getAllTweets,
    getUserTweets,
    updateTweet,
    deleteTweet
}
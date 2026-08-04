import mongoose from "mongoose"
import {Comment} from "../models/comment.models.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {

    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }

    const comments = await Comment.find({video: videoId})
        .populate("owner", "fullname username avatar")
        .sort({createdAt: -1})
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))

    return res
        .status(200)
        .json(new ApiResponse(200, comments, "Comments fetched successfully"))

});

const getTweetComments = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    const {page = 1, limit = 10} = req.query

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId")
    }

    const comments = await Comment.find({tweet: tweetId})
        .populate("owner", "fullname username avatar")
        .sort({createdAt: -1})
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))

    return res
        .status(200)
        .json(new ApiResponse(200, comments, "Comments fetched successfully"))
});

const addComment = asyncHandler(async (req, res) => {
    
    const {videoId, tweetId} = req.params
    const {content} = req.body

    if (!content?.trim()) {
        throw new ApiError(400, "Content is required")
    }

    if (!videoId && !tweetId) {
        throw new ApiError(400, "A videoId or tweetId is required")
    }

    if (videoId && !isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid videoId")
    }
    if (tweetId && !isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId")
    }

    const comment = await Comment.create({
        content,
        video: videoId || undefined,
        tweet: tweetId || undefined,
        owner: req.user._id
    })

    return res
        .status(201)
        .json(new ApiResponse(201, comment, "Comment added successfully"))
})

const updateComment = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    const {content} = req.body

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid commentId")
    }
    if (!content?.trim()) {
        throw new ApiError(400, "Content is required")
    }

    const comment = await Comment.findById(commentId)

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }

    if (comment.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to edit this comment")
    }

    comment.content = content
    await comment.save()

    return res
        .status(200)
        .json(new ApiResponse(200, comment, "Comment updated successfully"))
})

const deleteComment = asyncHandler(async (req, res) => {
    
    const {commentId} = req.params

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid commentId")
    }

    const comment = await Comment.findById(commentId)

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }

    if (comment.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to delete this comment")
    }

    await Comment.findByIdAndDelete(commentId)

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Comment deleted successfully"))
});

export {
    getVideoComments, 
    getTweetComments,
    addComment, 
    updateComment,
    deleteComment
}
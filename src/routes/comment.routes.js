import { Router } from 'express';
import {
    addComment,
    deleteComment,
    getVideoComments,
    getTweetComments,
    updateComment,
} from "../controllers/comment.controllers.js"
import {verifyJWT} from "../middlewares/auth.middlewares.js"

const router = Router();

// router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

// public - guests can read comments
router.route("/:videoId").get(getVideoComments);
router.route("/t/:tweetId").get(getTweetComments);

// protected - posting/editing/deleting needs a logged-in owner
router.route("/:videoId").post(verifyJWT, addComment);
router.route("/t/:tweetId").post(verifyJWT, addComment);
router.route("/c/:commentId").patch(verifyJWT, updateComment).delete(verifyJWT, deleteComment);

export default router
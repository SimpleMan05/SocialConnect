import { Router } from 'express';
import {
    getSubscribedChannels,
    getUserChannelSubscribers,
    toggleSubscription,
} from "../controllers/subscription.controllers.js"
import {verifyJWT} from "../middlewares/auth.middlewares.js"

const router = Router();
// router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

// public - anyone can see a channel's subscriber count / who it's following
router.route("/c/:channelId").get(getUserChannelSubscribers);
router.route("/u/:subscriberId").get(getSubscribedChannels);

// protected - only a signed-in user can subscribe/unsubscribe
router.route("/c/:channelId").post(verifyJWT, toggleSubscription);

export default router
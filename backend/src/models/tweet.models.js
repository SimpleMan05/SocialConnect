import mongoose, {Schema} from "mongoose";

const tweetSchema = new Schema({
    content: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: function (value) {
                const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
                return wordCount > 0 && wordCount <= 100;
            },
            message: "A tweet must be between 1 and 100 words"
        } 
    },
    category:{
        type: String,
        enum: ["standup", "one-liner","storytelling", "improv", "parody", "satire"],
        required: false
    },
    likesCount:{
        type: Number,
        default: 0
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User"
    }
}, {timestamps: true})


export const Tweet = mongoose.model("Tweet", tweetSchema)
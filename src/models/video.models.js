import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema({
    videoFile:{
        type:String,
        required:true,
    },
    thumbnail:{
        type:String,
        required: true
    },
    title:{
        type:String,
        required: true
    },
    description:{
        type:String,
        required: true
    },
     category:{
        type: String,
        enum: ["standup", "one-liner","storytelling", "improv", "sketch", "parody", "satire", "musical", "prop comedy", "physical comedy", "mimicry"],
        required: false
    },
    views:{
        type:Number,
        default: 0
    },
    likesCount:{
        type: Number,
        default: 0
    },
    duration:{
        type:Number,
        required: true
    },
    isPublished:{
        type:Boolean,
        default:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},
{
    timestamps: true
});

videoSchema.plugin(mongooseAggregatePaginate);

export const Video = mongoose.model("Video", videoSchema);
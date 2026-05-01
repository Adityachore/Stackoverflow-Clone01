import mongoose from "mongoose";

const postSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    mediaUrl: { type: String, default: "" },
    mediaType: { type: String, default: "image", enum: ["image", "video", ""] },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    comments: [
        {
            userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
            user: String,
            comment: String,
            postedOn: { type: Date, default: Date.now }
        }
    ],
    // Track shares as array of user IDs (production-ready)
    shares: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    // Legacy count field kept for backward compat
    sharedCount: { type: Number, default: 0 },
    visibility: { type: String, enum: ["public", "friends"], default: "friends" },
    tags: [{ type: String }],
}, { timestamps: true });

// Indexes for fast feed queries
postSchema.index({ userId: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

export default mongoose.model("Post", postSchema);

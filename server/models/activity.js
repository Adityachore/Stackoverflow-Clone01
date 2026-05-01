import mongoose from "mongoose";

const activitySchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
        index: true
    },
    type: {
        type: String,
        required: true,
        enum: [
            "post_created",       // User created a social post
            "post_liked",         // User liked someone's post
            "post_commented",     // User commented on a post
            "post_shared",        // User shared a post
            "friend_request_sent",    // Sent a friend request
            "friend_request_accepted", // Accepted a friend request
            "friend_added",       // A new friend was added (both sides)
            "user_followed",      // User followed someone
            "user_unfollowed",    // User unfollowed someone
            "question_asked",     // Asked a question
            "question_answered",  // Answered a question
            "answer_upvoted",     // Upvoted an answer
            "answer_downvoted",   // Downvoted an answer
            "points_earned",      // Earned reward points
            "points_transferred", // Transferred points to another user
            "profile_updated",    // Profile was updated
            "login",              // User logged in
        ]
    },
    // Human-readable description of what happened
    description: { type: String, required: true },
    // Optional reference to related content
    referenceId: { type: mongoose.Schema.Types.ObjectId },
    referenceModel: { type: String, enum: ["Post", "question", "user", "Friendship"] },
    // Optional target user (who was the recipient of the action)
    targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    targetUserName: { type: String },
    // Points delta (if any)
    pointsDelta: { type: Number, default: 0 },
    // Visibility: whether other users can see this activity
    isPublic: { type: Boolean, default: true }
}, { timestamps: true });

// Index for fast per-user feed queries
activitySchema.index({ userId: 1, createdAt: -1 });
activitySchema.index({ createdAt: -1 });

export default mongoose.model("Activity", activitySchema);

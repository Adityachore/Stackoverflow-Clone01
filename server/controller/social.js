import Post from "../models/post.js";
import User from "../models/auth-model.js";
import Friendship from "../models/friendship.js";
import mongoose from "mongoose";

export const createPost = async (req, res) => {
    const { description, mediaUrl, mediaType } = req.body;
    const userId = req.userid;

    try {
        const userDoc = await User.findById(userId);
        if (!userDoc) return res.status(404).json({ message: "User not found" });

        // Count accepted friends from Friendship model
        const friendCount = await Friendship.countDocuments({
            $or: [
                { requester: userId, status: 'accepted' },
                { recipient: userId, status: 'accepted' }
            ]
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const postsToday = await Post.countDocuments({
            userId,
            createdAt: { $gte: today }
        });

        let limit = 0;
        if (friendCount === 0) limit = 0;
        else if (friendCount === 1) limit = 1;
        else if (friendCount >= 2 && friendCount < 10) limit = 2;
        else limit = Infinity;

        if (limit !== Infinity && postsToday >= limit) {
            return res.status(403).json({
                message: `Posting limit reached. You have ${friendCount} friend(s) — daily limit: ${limit === 0 ? 'No posts (add a friend first!)' : limit}.`
            });
        }

        const newPost = new Post({
            userId,
            name: userDoc.name,
            description,
            mediaUrl: mediaUrl || "",
            mediaType: mediaType || "image"
        });

        await newPost.save();
        res.status(201).json(newPost);
    } catch (error) {
        console.error("createPost error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const getFeed = async (req, res) => {
    const userId = req.userid;

    try {
        if (!userId) return res.status(200).json([]);

        const friendships = await Friendship.find({
            $or: [
                { requester: userId, status: 'accepted' },
                { recipient: userId, status: 'accepted' }
            ]
        });

        const friendIds = friendships.map(f =>
            f.requester.toString() === userId
                ? f.recipient.toString()
                : f.requester.toString()
        );

        const allowedUserIds = [userId, ...friendIds];

        const posts = await Post.find({ userId: { $in: allowedUserIds } })
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json(posts);
    } catch (error) {
        console.error("getFeed error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const likePost = async (req, res) => {
    const { id } = req.params;
    const userId = req.userid;

    try {
        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        const alreadyLiked = post.likes.some(lid => lid.toString() === userId);

        if (alreadyLiked) {
            post.likes = post.likes.filter(lid => lid.toString() !== userId);
        } else {
            post.likes.push(new mongoose.Types.ObjectId(userId));
            // Award 5 bonus points to post author when likes hit 5
            if (post.likes.length === 5) {
                await User.findByIdAndUpdate(post.userId, { $inc: { points: 5 } });
            }
        }

        await post.save();
        res.status(200).json(post);
    } catch (error) {
        console.error("likePost error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const commentPost = async (req, res) => {
    const { id } = req.params;
    const { commentBody } = req.body;
    const userId = req.userid;

    try {
        const post = await Post.findById(id);
        const userDoc = await User.findById(userId);

        if (!post) return res.status(404).json({ message: "Post not found" });
        if (!userDoc) return res.status(404).json({ message: "User not found" });

        post.comments.push({
            userId,
            user: userDoc.name,
            comment: commentBody,
            postedOn: new Date()
        });

        await post.save();
        res.status(200).json(post);
    } catch (error) {
        console.error("commentPost error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const sharePost = async (req, res) => {
    const { id } = req.params;
    const userId = req.userid;

    try {
        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        const alreadyShared = (post.shares || []).some(sid => sid.toString() === userId);
        if (!alreadyShared) {
            post.shares.push(new mongoose.Types.ObjectId(userId));
            post.sharedCount = post.shares.length;
        }

        await post.save();
        res.status(200).json(post);
    } catch (error) {
        console.error("sharePost error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        // Only return verified real users, sorted by reputation
        const users = await User.find({ isVerified: true })
            .select('name _id avatar about reputation friends points')
            .sort({ reputation: -1 });
        res.status(200).json(users);
    } catch (error) {
        console.error("getAllUsers error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const uploadMedia = async (req, res) => {
    const { mediaData, mediaType } = req.body;

    try {
        if (!mediaData) {
            return res.status(400).json({ message: "No media data provided" });
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm'];
        if (mediaType && !allowedTypes.some(t => mediaType.includes(t.split('/')[1]))) {
            return res.status(400).json({ message: "Invalid media type" });
        }

        // In production: upload to S3/Cloudinary and return the CDN URL
        res.status(200).json({
            mediaUrl: mediaData,
            mediaType: mediaType || 'image'
        });
    } catch (error) {
        console.error("uploadMedia error:", error);
        res.status(500).json({ message: "Failed to upload media" });
    }
};

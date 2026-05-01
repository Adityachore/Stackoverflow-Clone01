import user from "../models/auth-model.js";
import { checkRole, isAdmin } from "../middleware/roleAuth.js";

/**
 * Assign or update user role (Admin only)
 * PUT /user/assign-role/:userId
 * Body: { role: "user" | "moderator" | "admin" }
 */
export const assignUserRole = async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;
  const requesterId = req.userid;

  try {
    // Validate role
    const validRoles = ['user', 'moderator', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ 
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}` 
      });
    }

    // Check if admin is trying to demote themselves
    const requester = await user.findById(requesterId).select('role');
    if (!requester || requester.role !== 'admin') {
      return res.status(403).json({ message: "Only admins can assign roles" });
    }

    // Find target user
    const targetUser = await user.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Cannot demote other admins
    if (targetUser.role === 'admin' && role !== 'admin') {
      return res.status(403).json({ message: "Cannot demote other admins" });
    }

    // Update role
    const oldRole = targetUser.role;
    targetUser.role = role;
    await targetUser.save();

    return res.status(200).json({
      message: "User role updated successfully",
      userId,
      oldRole,
      newRole: role,
      userDetails: {
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role
      }
    });
  } catch (error) {
    console.error("Assign role error:", error);
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

/**
 * Get user role info
 * GET /user/role/:userId
 */
export const getUserRole = async (req, res) => {
  const { userId } = req.params;

  try {
    const targetUser = await user.findById(userId).select('name email role reputation');
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Map role to permissions
    const rolePermissions = {
      user: [
        'view_questions',
        'ask_question',
        'answer_question',
        'create_post',
        'comment',
        'vote',
        'participate_challenges'
      ],
      moderator: [
        'view_questions',
        'ask_question',
        'answer_question',
        'create_post',
        'comment',
        'vote',
        'participate_challenges',
        'edit_other_posts',
        'delete_spam',
        'flag_content',
        'manage_comments'
      ],
      admin: [
        'all',
        'manage_users',
        'manage_roles',
        'manage_content',
        'view_logs',
        'system_settings'
      ]
    };

    return res.status(200).json({
      user: targetUser,
      role: targetUser.role,
      permissions: rolePermissions[targetUser.role],
      roleHierarchy: ['user', 'moderator', 'admin']
    });
  } catch (error) {
    console.error("Get role error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

/**
 * Get all users with their roles
 * GET /user/roles/list (Admin only)
 */
export const getAllUsersWithRoles = async (req, res) => {
  try {
    const users = await user
      .find()
      .select('name email role reputation joinDate')
      .sort({ role: -1, reputation: -1 });

    // Count by role
    const roleCounts = {
      admin: users.filter(u => u.role === 'admin').length,
      moderator: users.filter(u => u.role === 'moderator').length,
      user: users.filter(u => u.role === 'user').length
    };

    return res.status(200).json({
      totalUsers: users.length,
      roleCounts,
      users
    });
  } catch (error) {
    console.error("Get users with roles error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

/**
 * Promote moderator to admin
 * PUT /user/promote/:userId (Admin only)
 */
export const promoteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const targetUser = await user.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (targetUser.role === 'admin') {
      return res.status(400).json({ message: "User is already an admin" });
    }

    targetUser.role = 'admin';
    await targetUser.save();

    return res.status(200).json({
      message: `User promoted to admin`,
      user: {
        name: targetUser.name,
        email: targetUser.email,
        newRole: 'admin'
      }
    });
  } catch (error) {
    console.error("Promote error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

/**
 * Demote admin to moderator
 * PUT /user/demote/:userId (Admin only)
 */
export const demoteUser = async (req, res) => {
  const { userId } = req.params;
  const requesterId = req.userid;

  try {
    // Cannot demote yourself
    if (userId === requesterId) {
      return res.status(403).json({ message: "Cannot demote yourself" });
    }

    const targetUser = await user.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (targetUser.role === 'user') {
      return res.status(400).json({ message: "User is already a regular user" });
    }

    const oldRole = targetUser.role;
    targetUser.role = 'moderator';
    await targetUser.save();

    return res.status(200).json({
      message: `User demoted from ${oldRole} to moderator`,
      user: {
        name: targetUser.name,
        email: targetUser.email,
        oldRole,
        newRole: 'moderator'
      }
    });
  } catch (error) {
    console.error("Demote error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

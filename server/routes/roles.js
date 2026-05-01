import express from "express";
import auth from "../middleware/auth.js";
import { isAdmin, isModerator } from "../middleware/roleAuth.js";
import {
  assignUserRole,
  getUserRole,
  getAllUsersWithRoles,
  promoteUser,
  demoteUser
} from "../controller/role-controller.js";

const router = express.Router();

// Public - View role info
router.get("/info/:userId", getUserRole);

// Admin only - Manage roles
router.put("/assign/:userId", auth, isAdmin, assignUserRole);
router.get("/list", auth, isAdmin, getAllUsersWithRoles);
router.put("/promote/:userId", auth, isAdmin, promoteUser);
router.put("/demote/:userId", auth, isAdmin, demoteUser);

export default router;

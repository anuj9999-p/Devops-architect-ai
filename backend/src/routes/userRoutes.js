import { Router } from "express";
import { clerkClient } from "@clerk/express";
import { requireClerkAuth, getUserId } from "../middleware/clerkAuth.js";
import User from "../models/User.js";

const router = Router();

router.use(requireClerkAuth);

// GET /api/users/me - upserts a local cache row and returns profile
router.get("/me", async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const clerkUser = await clerkClient.users.getUser(userId);

    const user = await User.findOneAndUpdate(
      { clerkId: userId },
      {
        clerkId: userId,
        email: clerkUser.emailAddresses?.[0]?.emailAddress || "",
        firstName: clerkUser.firstName || "",
        lastName: clerkUser.lastName || "",
        imageUrl: clerkUser.imageUrl || "",
        lastLoginAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

export default router;

import mongoose from "mongoose";

/**
 * Clerk remains the source of truth for authentication. This model
 * simply mirrors minimal profile info locally so we can populate
 * project/analysis lists without calling the Clerk API every time.
 */
const userSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: { type: String, default: "" },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

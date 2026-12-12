import userModel from "../models/userModel.js";

export const getUserData = async (req, res) => {
  try {
    const userId = req.userId || req.body?.userId;
    const user = await userModel.findById(userId).select("-password");
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User Not Found" });
    }
    res.json({
      success: true,
      userData: { name: user.name, isAccountVerified: user.isAccountVerified },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

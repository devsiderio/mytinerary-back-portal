import User from "../../models/User.js";

export default async (req, res) => {
  try {
    let deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        response: null,
      });
    }
    return res.status(200).json({
      success: true,
      message: "User deleted!",
      response: deletedUser._id,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "User not deleted",
      response: null,
    });
  }
};

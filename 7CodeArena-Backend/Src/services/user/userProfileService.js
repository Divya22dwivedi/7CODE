const User = require("../../models/userModel");
const cloudinary = require("cloudinary").v2;

const updateAvatar = async (req, res) => {
  try {
    const userId = req.result._id; 
    const { avatar } = req.body; 

    if (!avatar) {
      return res.status(400).json({ message: "No image data provided" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let publicId = "local_default";
    let imageUrl = avatar;

    // Check karein ki kya user ne local default avatar select kiya hai ya custom upload hai
    if (avatar.startsWith("/avatars/")) {
      // Agar pehle Cloudinary par koi custom image thi, toh use delete kar dein
      if (user.avatar && user.avatar.public_id && user.avatar.public_id !== "local_default" && user.avatar.public_id !== "temp_id") {
        try {
          await cloudinary.uploader.destroy(user.avatar.public_id);
        } catch (destroyError) {
          console.warn("Cloudinary delete failed:", destroyError.message);
        }
      }
    } else {
      // Agar custom image hai, toh purani Cloudinary image delete karke nayi upload karein
      if (user.avatar && user.avatar.public_id && user.avatar.public_id !== "local_default" && user.avatar.public_id !== "temp_id") {
        try {
          await cloudinary.uploader.destroy(user.avatar.public_id);
        } catch (destroyError) {
          console.warn("Cloudinary delete failed:", destroyError.message);
        }
      }

      const myCloud = await cloudinary.uploader.upload(avatar, {
        folder: "avatars",
        width: 250,
        crop: "scale",
        resource_type: "auto"
      });

      publicId = myCloud.public_id;
      imageUrl = myCloud.secure_url;
    }

    // User document update karein
    user.avatar = {
      public_id: publicId,
      url: imageUrl,
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: "Avatar updated successfully",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Avatar Update Error:", error);
    res.status(500).json({ 
      success: false,
      message: error.message || "Internal Server Error" 
    });
  }
};

const deleteAvatar = async (req, res) => {
  try {
    const userId = req.result?._id; 
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 1. Delete from Cloudinary if it exists
    const imageId = user.avatar?.public_id;
    if (imageId && imageId !== "none") {
        await cloudinary.uploader.destroy(imageId);
    }

    // 2. Set back to default values
    // We use "none" instead of "" to satisfy the 'required: true' validation in Mongoose
    user.avatar = {
        public_id: "", 
        url: "" 
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: "Avatar removed",
      user: {
        _id: user._id,
        username: user.username,
        avatar: user.avatar // This ensures Redux gets the updated data
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
    try {
        // Change req.user to req.result to match your middleware
        if (!req.result || !req.result._id) {
            return res.status(401).json({ 
                success: false, 
                message: "Unauthorized: User object missing in request" 
            });
        }

        const userId = req.result._id; 
        const updates = req.body;

        // Security: Remove sensitive fields
        delete updates.password;
        delete updates.role;
        delete updates.emailId;

        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { $set: updates }, 
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        console.error("UPDATE_PROFILE_ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteProfile = async (req, res) => { 
    try { 
        const userId = req.result._id; 
 
        // 1. Check if the user exists before attempting deletion 
        const user = await User.findById(userId); 
        if (!user) { 
            return res.status(404).json({ message: "User not found" }); 
        } 
 
        // 2. Delete all submissions associated with this user 
        // This keeps your 'submissions' collection clean 
        //await Submission.deleteMany({ userId }); 
 
        // 3. Delete the user profile itself 
        await User.findByIdAndDelete(userId); 
 
        // 4. Return structured JSON response 
        res.status(200).json({  
            message: "Profile and all associated data deleted successfully", 
            deletedUserId: userId  
        }); 
 
    } catch (err) { 
        console.error("Error in deleteProfile:", err); 
        res.status(500).json({ error: "Internal Server Error: " + err.message }); 
    } 
}; 

module.exports = {
  updateAvatar,
  deleteAvatar,
  updateProfile,
  deleteProfile
};
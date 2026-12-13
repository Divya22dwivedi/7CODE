const User = require("../../models/userModel");
const validate = require("../../utils/validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminRegister = async (req, res) => {
    try {
        // 1. Run common validation (Checks username, email, password, confirmPassword)
        validate(req.body);

        const { username, emailId, password, role } = req.body;

        // 2. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create User/Admin
        const user = await User.create({
            username,
            emailId,
            password: hashedPassword,
            // If role is provided, use it (e.g., 'admin'). 
            // If role is undefined, Mongoose schema uses default: 'user'
            role: role, 
            avatar: {
                public_id: "temp_id",
                url: "https://example.com/default.png" 
            } 
        }); 
        console.log(user) 
 
        // 4. Generate JWT Token 
        const token = jwt.sign( 
            { id: user._id, emailId: user.emailId, role: user.role },  
            process.env.JWT_SECRET_KEY,  
            { expiresIn: '1h' } 
        ); 
 
        // 5. Set Cookie 
        res.cookie('token', token, { 
            httpOnly: true, 
            maxAge: 60 * 60 * 1000, 
            secure: process.env.NODE_ENV === "production" 
        }); 
 
        res.status(201).json({ 
            message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Registered Successfully`, 
            user: { 
                id: user._id, 
                username: user.username, 
                role: user.role 
            } 
        }); 
 
    } catch (err) { 
        if (err.code === 11000) { 
            return res.status(400).send("Error: Username or Email already exists"); 
        } 
        res.status(400).send("Error: " + err.message); 
    } 
} 

const updateUserRole = async (req, res) => { 
    try { 
        const { id } = req.params; 
        const { role } = req.body; // Expecting "admin" or "user" 
 
        // 1. Check if the provided role is valid 
        const validRoles = ["admin", "user"]; 
        if (role && !validRoles.includes(role)) { 
            throw new Error("Invalid role type. Please use 'admin' or 'user'."); 
        } 
 
        // 2. Find and Update 
        // If 'role' isn't in the body, you could also write logic to "toggle" the current role 
        const user = await User.findByIdAndUpdate( 
            id, 
            { role: role },  
            { new: true, runValidators: true } 
        ); 
 
        if (!user) { 
            return res.status(404).json({ success: false, message: "User not found" }); 
        } 
 
        res.status(200).json({ 
            success: true, 
            message: `User ${user.username} is now a ${user.role}`, 
            data: user 
        }); 
 
    } catch (err) { 
        res.status(400).json({ success: false, message: "Error: " + err.message }); 
    } 
}; 

const adminDeleteUser = async (req, res) => { 
    try { 
        // 1. Get the ID of the user to be deleted from the URL parameters 
        const targetUserId = req.params.id; 
         
        // 2. Get the ID of the logged-in Admin (from your userMiddleware) 
        const adminId = req.result._id.toString(); 
 
        // 3. SECURITY: Prevent Admin from deleting themselves via this route 
        if (targetUserId === adminId) { 
            return res.status(400).json({  
                success: false,  
                message: "You cannot delete your own admin account through the user management panel."  
            }); 
        } 
 
        // 4. Check if the target user exists 
        const user = await User.findById(targetUserId); 
        if (!user) { 
            return res.status(404).json({ success: false, message: "User not found" }); 
        } 
 
        // 5. Clean up associated data (Submissions) 
        //await Submission.deleteMany({ userId: targetUserId }); 
 
        // 6. Delete the User profile 
        await User.findByIdAndDelete(targetUserId); 
 
        // 7. Success Response 
        res.status(200).json({  
            success: true, 
            message: `User '${user.username}' and all their data have been deleted successfully.`, 
            deletedUserId: targetUserId  
        }); 
 
    } catch (err) { 
        console.error("Error in adminDeleteUser:", err); 
        res.status(500).json({  
            success: false,  
            message: "Internal Server Error: " + err.message  
        }); 
    } 
}; 

module.exports = {
  adminRegister,
  updateUserRole,
  adminDeleteUser,
};

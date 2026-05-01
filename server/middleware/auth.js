import jwt from "jsonwebtoken";
import User from "../models/auth-model.js";

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token provided" });

    let decodedata = jwt.verify(token, process.env.JWT_SECRET);
    req.userid = decodedata?.id;
    
    // Fetch user role from database
    const user = await User.findById(decodedata?.id).select('role');
    req.userrole = user?.role || 'user';
    
    next();
  } catch (error) {
    console.log(error);
    res.status(401).json({ message: "Authentication failed" });
  }
};
export default auth
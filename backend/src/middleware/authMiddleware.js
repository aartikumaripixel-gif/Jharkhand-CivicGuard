import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(503).json({ success: false, message: 'Authentication is not configured.' });
    }
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login.'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('_id role');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account is no longer available. Please login again.' });
    }

    req.user = {
      userId: user._id,
      role: user.role
    };

    next();

  } catch (error) {
    if (error.name === 'MongoServerError' || error.name === 'MongooseServerSelectionError') {
      return res.status(503).json({ success: false, message: 'Authentication service is temporarily unavailable.' });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

export default protect;

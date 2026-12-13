import Complaint from '../models/Complaint.js';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';

// GET all complaints
export const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find().select('-__v').sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });

  } catch (error) {
    console.error('Admin complaint list failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to load complaints right now.'
    });
  }
};

// GET complaints of logged-in citizen
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });

  } catch (error) {
    console.error('Citizen complaint list failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to load your complaints right now.'
    });
  }
};

// POST new complaint
export const addComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      district,
      location,
      riskLevel,
      urgency,
      publicImpact,
      recommendedAction,
      responsibleDepartment
    } = req.body;

    const requiredFields = { title, description, category, district, location };
    if (Object.values(requiredFields).some((value) => typeof value !== 'string' || !value.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, district and location are required'
      });
    }
    if (title.length > 120 || description.length > 3000 || category.length > 80 || district.length > 100 || location.length > 200) {
      return res.status(400).json({ success: false, message: 'One or more complaint fields exceed the allowed length.' });
    }
    const analysisFields = [
      [urgency, 160],
      [publicImpact, 500],
      [recommendedAction, 500],
      [responsibleDepartment, 120]
    ];
    if (analysisFields.some(([value, maxLength]) => value != null && (typeof value !== 'string' || value.length > maxLength))) {
      return res.status(400).json({ success: false, message: 'One or more AI assessment fields are invalid.' });
    }

    const validLevels = ['High', 'Medium', 'Low'];

    const finalRisk = validLevels.includes(riskLevel)
      ? riskLevel
      : 'Medium';

    const newComplaint = await Complaint.create({
  user: req.user.userId,

  title,
      description: description.trim(),
      category: category.trim(),
      district: district.trim(),
      location: location.trim(),

  riskLevel: finalRisk,
  priority: finalRisk,

  urgency: urgency || 'Not analyzed',
  publicImpact: publicImpact || 'Not analyzed',
  recommendedAction: recommendedAction || 'Not analyzed',
  responsibleDepartment: responsibleDepartment || 'Not identified'
});

    res.status(201).json({
      success: true,
      message: 'Complaint added successfully',
      data: newComplaint
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Complaint details are invalid.' });
    }
    console.error('Complaint creation failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to save complaint right now.'
    });
  }
};

// UPDATE complaint status
export const updateComplaint = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid complaint ID.' });
    }

    const allowedStatuses = [
      'Pending',
      'In progress',
      'Resolved'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint status'
      });
    }

   const filter = req.user.role === 'admin'
  ? { _id: id }
  : { _id: id, user: req.user.userId };

const complaint = await Complaint.findOneAndUpdate(
  filter,
  { status },
  { new: true, runValidators: true }
);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (complaint.user) {
  await Notification.create({
    user: complaint.user,
    complaint: complaint._id,
    message: `Your complaint "${complaint.title}" status is now ${complaint.status}.`
  });
}

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: complaint
    });

  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Invalid complaint update.' });
    console.error('Complaint update failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to update complaint right now.'
    });
  }
};

// DELETE complaint
export const deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid complaint ID.' });
    }

   const filter = req.user.role === 'admin'
  ? { _id: id }
  : { _id: id, user: req.user.userId };

const complaint = await Complaint.findOneAndDelete(filter);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully'
    });

  } catch (error) {
    console.error('Complaint deletion failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to delete complaint right now.'
    });
  }
};

// GET complaint by ID
export const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
   

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const complaint = await Complaint.findOne({
  _id: id,
  user: req.user.userId
   });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      data: complaint
    });

  } catch (error) {
    console.error('Complaint lookup failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Unable to load complaint right now.'
    });
  }
};

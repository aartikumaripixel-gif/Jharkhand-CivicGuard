import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import Complaint from '../models/Complaint.js';

export const submitFeedback = async (req, res) => {
  try {
    const { complaintId, rating, comment = '' } = req.body;
    if (!mongoose.Types.ObjectId.isValid(complaintId || '')) {
      return res.status(400).json({ success: false, message: 'A valid complaint ID is required.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be a whole number from 1 to 5.' });
    }
    if (typeof comment !== 'string' || comment.length > 500) {
      return res.status(400).json({ success: false, message: 'Comment must be 500 characters or fewer.' });
    }

    const complaint = await Complaint.findOne({ _id: complaintId, user: req.user.userId }).select('_id status');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found.' });
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Feedback is available only for resolved complaints.' });
    }

    const feedback = await Feedback.create({ user: req.user.userId, complaint: complaintId, rating, comment: comment.trim() });
    return res.status(201).json({ success: true, message: 'Feedback submitted successfully!', data: feedback });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Feedback already submitted for this complaint.' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Feedback is invalid.' });
    }
    console.error('Feedback submission failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to submit feedback right now.' });
  }
};

export const getFeedbackSummary = async (_req, res) => {
  try {
    const [summary] = await Feedback.aggregate([
      { $group: { _id: null, total: { $sum: 1 }, average: { $avg: '$rating' } } }
    ]);
    const distributionRows = await Feedback.aggregate([
      { $group: { _id: '$rating', count: { $sum: 1 } } }
    ]);
    const distribution = Object.fromEntries([1, 2, 3, 4, 5].map((rating) => [rating, 0]));
    distributionRows.forEach(({ _id, count }) => { distribution[_id] = count; });

    const data = await Feedback.find()
      .select('complaint rating comment createdAt')
      .populate('complaint', 'title')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: summary?.total || 0,
      averageRating: summary ? Math.round(summary.average * 10) / 10 : 0,
      distribution,
      data
    });
  } catch (error) {
    console.error('Feedback dashboard failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load feedback right now.' });
  }
};

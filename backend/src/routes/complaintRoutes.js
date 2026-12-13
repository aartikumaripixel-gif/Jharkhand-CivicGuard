import express from 'express';

import {
  getComplaints,
  getMyComplaints,
  getComplaintById,
  addComplaint,
  updateComplaint,
  deleteComplaint
} from '../controllers/complaintController.js';

import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';

const router = express.Router();

// Admin: View all complaints
router.get('/', protect, adminOnly, getComplaints);

// Citizen: View own complaints
router.get('/my', protect, getMyComplaints);

// Citizen: Track own complaint
router.get('/:id', protect, getComplaintById);

// Citizen: Submit complaint
router.post('/', protect, addComplaint);

// Admin: Update complaint status
router.put('/:id', protect, adminOnly, updateComplaint);

// Admin: Delete complaint
router.delete('/:id', protect, adminOnly, deleteComplaint);

export default router;
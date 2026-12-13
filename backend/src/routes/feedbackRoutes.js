import express from 'express';
import { getFeedbackSummary, submitFeedback } from '../controllers/feedbackController.js';
import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';

const router = express.Router();

router.post('/', protect, submitFeedback);
router.get('/', protect, adminOnly, getFeedbackSummary);

export default router;

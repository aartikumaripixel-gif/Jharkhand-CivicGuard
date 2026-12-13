import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true
    },
    district: {
      type: String,
      required: true
    },
    user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
},
    location: {
      type: String,
      required: true,
      trim: true
    },

    // AI Analysis Fields
    riskLevel: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium'
    },
    urgency: {
      type: String,
      default: 'Not analyzed'
    },
    publicImpact: {
      type: String,
      default: 'Not analyzed'
    },
    recommendedAction: {
      type: String,
      default: 'Not analyzed'
    },
    responsibleDepartment: {
      type: String,
      default: 'Not identified'
    },

    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium'
    },
    status: {
      type: String,
      enum: ['Pending', 'In progress', 'Resolved'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint;
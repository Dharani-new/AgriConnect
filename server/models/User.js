import mongoose from "mongoose";
import bcrypt from "bcrypt"

const FarmerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    // location: {
    //   type: { type: String, default: 'Point' },
    //   coordinates: [Number],
    //   default: [0, 0]
    // },
    farmSize: { type: Number, required: true },
    crops: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Crop' }],
    experience: { type: Number, required: true },
    pin: { type: String, required: true },
    farmingDays: [{
      date: { type: Date },
      activities: [{
        name: { type: String },
        hours: { type: Number },
      }],
    }],
    sustainabilityScore: { type: Number, default: 0 },
    farmingHabits: [{
      name: { type: String },
      completedSessions: { type: Number, default: 0 },
      totalSessions: { type: Number },
    }],
    createdAt: { type: Date, default: Date.now },
  });

  const FeedbackSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    farmerName: { type: String, required: true },
    cropType: { type: String, required: true },
    cropYield: { type: String, required: true },
    review: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  });
  
  export const Feedback = mongoose.model('Feedback', FeedbackSchema);
  
  const CustomerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: String, required: true },
    preferredProducts: [{ type: String }],
    purchaseHistory: [{
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
      date: { type: Date, default: Date.now },
    }],
    createdAt: { type: Date, default: Date.now },
  });
export const Customer = mongoose.model('Customer', CustomerSchema);
FarmerSchema.index({ location: '2dsphere' });

export const Farmer = mongoose.model('Farmer', FarmerSchema);
const RequestSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  biddedPrice: { type: Number, required: true },
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

export const Request = mongoose.model('Request', RequestSchema);
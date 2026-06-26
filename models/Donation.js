import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Nullable until an NGO accepts it
    },
    foodDetails: {
      type: String,
      required: [true, 'Please provide details about the food items.'],
    },
    quantity: {
      type: String,
      required: [true, 'Please specify the quantity (e.g., "Serves 20 people", "5 kg").'],
    },
    pickupAddress: {
      type: String,
      required: [true, 'Please provide a pickup address.'],
    },
    pickupTime: {
      type: Date,
      required: [true, 'Please specify a preferred pickup date and time.'],
    },
    status: {
      type: String,
      enum: ['available', 'accepted', 'collected', 'completed', 'cancelled'],
      default: 'available',
    },
    donorConfirmation: {
      type: Boolean,
      default: false,
    },
    ngoConfirmation: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Donation || mongoose.model('Donation', DonationSchema);
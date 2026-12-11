import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  ticketCategory: {
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true }
  },
  registrationId: { type: String, required: true, unique: true },
  responses: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });

registrationSchema.index({ eventId:  1, createdAt: -1 });
export default mongoose.model('Registration', registrationSchema);

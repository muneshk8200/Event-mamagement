import mongoose from 'mongoose';

const formFieldSchema = new mongoose.Schema({
  key: { type: String, required: true, trim: true },
  label: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: ['text', 'textarea', 'email', 'phone', 'number', 'select', 'radio', 'checkbox', 'date'],
    default: 'text'
  },
  required: { type: Boolean, default: false },
  options: [{ type: String }]
}, { _id: false });

const sectionSchema = new mongoose.Schema({
  type: { type: String, required: true },
  title: { type: String, default: '' },
  content: { type: String, default: '' },
  items: [{ type: mongoose.Schema.Types.Mixed }],
  visible: { type: Boolean, default: true }
}, { _id: false });

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  registrationStart: { type: Date },
  registrationEnd: { type: Date }
}, { _id: true });

const eventSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'Other' },
  date: { type: Date, required: true },
  startTime: { type: String, default: '' },
  endTime: { type: String, default: '' },
  venue: { type: String, default: '' },
  mode: { type: String, enum: ['online', 'offline'], default: 'offline' },
  organizerName: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  banner: { type: String, default: '' },
  logo: { type: String, default: '' },
  isPublished: { type: Boolean, default: false },
  isClosed: { type: Boolean, default: false },
  maxRegistrations: { type: Number, default: 0, min: 0 },
  formFields: { type: [formFieldSchema], default: [] },
  sections: { type: [sectionSchema], default: [] },
  theme: {
    primaryColor: { type: String, default: '#4f46e5' },
    font: { type: String, default: 'Inter' }
  },
  ticketCategories: { type: [ticketSchema], default: [] }
}, { timestamps: true });

eventSchema.index({ organizationId: 1, createdAt: -1 });
export default mongoose.model('Event', eventSchema);

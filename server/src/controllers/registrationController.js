import crypto from 'node:crypto';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { sendRegistrationEmail } from '../utils/email.js';
import { registrationsToCsv } from '../utils/csv.js';

const normalizeKey = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export async function createPublicRegistration(req, res) {
  const event = await Event.findOne({ slug: req.params.slug, isPublished: true });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.isClosed) return res.status(409).json({ message: 'Registrations are closed' });

  const now = new Date();
  if (event.maxRegistrations > 0) {
    const total = await Registration.countDocuments({ eventId: event.id });
    if (total >= event.maxRegistrations) return res.status(409).json({ message: 'Event capacity is full' });
  }

  const { ticketCategoryId, responses } = req.body;
  const ticket = event.ticketCategories.id(ticketCategoryId);
  if (!ticket) return res.status(400).json({ message: 'Please choose a valid ticket category' });
  if (ticket.registrationStart && now < ticket.registrationStart) {
    return res.status(409).json({ message: 'Registration has not started for this ticket' });
  }
  if (ticket.registrationEnd && now > ticket.registrationEnd) {
    return res.status(409).json({ message: 'Registration has ended for this ticket' });
  }

  const registeredCount = await Registration.countDocuments({
    eventId: event.id, 'ticketCategory.id': ticket.id
  });
  if (registeredCount >= ticket.quantity) return res.status(409).json({ message: 'This ticket category is sold out' });

  const safeResponses = {};
  for (const field of event.formFields) {
    const key = field.key || normalizeKey(field.label);
    const value = responses?.[key];
    if (field.required && (value === undefined || value === null || value === '')) {
      return res.status(400).json({ message: `${field.label} is required` });
    }
    if (value !== undefined) {
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
        return res.status(400).json({ message: `${field.label} must be a valid email` });
      }
      safeResponses[key] = value;
    }
  }

  const registrationId = `EVT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const registration = await Registration.create({
    eventId: event.id,
    organizationId: event.organizationId,
    ticketCategory: { id: ticket.id, name: ticket.name },
    registrationId,
    responses: safeResponses
  });

  const email = safeResponses.email;
  if (email) {
    try {
      await sendRegistrationEmail({ to: email, eventName: event.name, registrationId });
    } catch (error) {
      console.error('Confirmation email failed:', error.message);
    }
  }

  res.status(201).json({ message: 'Registration successful', registrationId, registration });
}

export async function listRegistrations(req, res) {
  const event = await Event.findOne({ _id: req.params.id, organizationId: req.organization.id }).select('_id');
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const { search = '', ticket = '' } = req.query;
  const query = { eventId: event.id, organizationId: req.organization.id };
  if (ticket) query['ticketCategory.id'] = ticket;

  let registrations = await Registration.find(query).sort({ createdAt: -1 }).lean();
  if (search) {
    const term = search.toLowerCase();
    registrations = registrations.filter((item) =>
      Object.values(item.responses || {}).some((value) => String(value).toLowerCase().includes(term))
    );
  }
  res.json({ registrations });
}

export async function exportRegistrations(req, res) {
  const event = await Event.findOne({ _id: req.params.id, organizationId: req.organization.id }).select('_id');
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const registrations = await Registration.find({
    eventId: event.id, organizationId: req.organization.id
  }).sort({ createdAt: -1 }).lean();

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="participants.csv"');
  res.send(registrationsToCsv(registrations));
}

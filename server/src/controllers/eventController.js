import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { toSlug } from '../utils/slug.js';

async function createUniqueSlug(name) {
  const base = toSlug(name) || 'event';
  let slug = base;
  let count = 1;
  while (await Event.exists({ slug })) {
    count += 1;
    slug = `${base}-${count}`;
  }
  return slug;
}

export async function createEvent(req, res) {
  const payload = { ...req.body };
  payload.organizationId = req.organization.id;
  payload.slug = await createUniqueSlug(payload.name);
  if (req.files?.banner?.[0]) payload.banner = `/uploads/${req.files.banner[0].filename}`;
  if (req.files?.logo?.[0]) payload.logo = `/uploads/${req.files.logo[0].filename}`;
  const event = await Event.create(payload);
  res.status(201).json({ event });
}

export async function listEvents(req, res) {
  const events = await Event.find({ organizationId: req.organization.id }).sort({ createdAt: -1 });
  res.json({ events });
}

export async function getEvent(req, res) {
  const event = await Event.findOne({
    _id: req.params.id,
    organizationId: req.organization.id
  });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ event });
}

export async function updateEvent(req, res) {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, organizationId: req.organization.id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ event });
}

export async function deleteEvent(req, res) {
  const event = await Event.findOneAndDelete({
    _id: req.params.id,
    organizationId: req.organization.id
  });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  await Registration.deleteMany({ eventId: event.id, organizationId: req.organization.id });
  res.json({ message: 'Event and its registrations deleted' });
}

export async function togglePublish(req, res) {
  const event = await Event.findOne({
    _id: req.params.id,
    organizationId: req.organization.id
  });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  event.isPublished = Boolean(req.body.isPublished);
  await event.save();
  res.json({ event });
}

export async function dashboard(req, res) {
  const organizationId = req.organization.id;
  const [totalEvents, activeEvents, totalRegistrations, upcomingEvents, recentRegistrations] = await Promise.all([
    Event.countDocuments({ organizationId }),
    Event.countDocuments({ organizationId, isPublished: true, isClosed: false }),
    Registration.countDocuments({ organizationId }),
    Event.find({ organizationId, date: { $gte: new Date() } }).sort({ date: 1 }).limit(5).select('name slug date isPublished'),
    Registration.find({ organizationId }).sort({ createdAt: -1 }).limit(8)
      .populate('eventId', 'name')
  ]);
  res.json({ stats: { totalEvents, activeEvents, totalRegistrations }, upcomingEvents, recentRegistrations });
}

export async function publicEvent(req, res) {
  const event = await Event.findOne({ slug: req.params.slug, isPublished: true }).lean();
  if (!event) return res.status(404).json({ message: 'Event not found or not published' });
  const counts = await Registration.aggregate([
    { $match: { eventId: event._id } },
    { $group: { _id: '$ticketCategory.id', count: { $sum: 1 } } }
  ]);
  const countByTicket = new Map(counts.map((item) => [String(item._id), item.count]));
  const tickets = event.ticketCategories.map((ticket) => ({
    ...ticket,
    registered: countByTicket.get(String(ticket._id)) || 0,
    remaining: Math.max(0, ticket.quantity - (countByTicket.get(String(ticket._id)) || 0))
  }));
  res.json({ event, tickets });
}

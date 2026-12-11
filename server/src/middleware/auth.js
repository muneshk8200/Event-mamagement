import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const organization = await Organization.findById(payload.organizationId).select('_id name email isActive');
    if (!organization || !organization.isActive) {
      return res.status(401).json({ message: 'Organization account is unavailable' });
    }

    req.organization = organization;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

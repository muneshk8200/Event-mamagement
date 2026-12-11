import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';

function createToken(organizationId) {
  return jwt.sign({ organizationId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  const { name, email, phone, password, description } = req.body;
  const existing = await Organization.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: 'Email is already registered' });

  const hashedPassword = await bcrypt.hash(password, 12);
  const organization = await Organization.create({
    name, email, phone, password: hashedPassword, description,
    logo: req.file ? `/uploads/${req.file.filename}` : ''
  });

  res.status(201).json({
    token: createToken(organization.id),
    organization: { id: organization.id, name: organization.name, email: organization.email }
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const organization = await Organization.findOne({ email: email.toLowerCase() }).select('+password');
  if (!organization || !(await bcrypt.compare(password, organization.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (!organization.isActive) return res.status(403).json({ message: 'Organization account is inactive' });

  res.json({
    token: createToken(organization.id),
    organization: { id: organization.id, name: organization.name, email: organization.email }
  });
}

export async function me(req, res) {
  res.json({ organization: req.organization });
}

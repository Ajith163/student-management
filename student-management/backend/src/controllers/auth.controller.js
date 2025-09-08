import jwt from 'jsonwebtoken';
import { z } from 'zod';
import config from '../config/config.js';
import { User } from '../models/index.js';
import { hashPassword, comparePassword } from '../utils/password.js';

const registerSchema = z.object({
	name: z.string().min(1),
	email: z.string().email(),
	password: z.string().min(6),
	role: z.enum(['admin', 'teacher']).optional(),
});

export const register = async (req, res) => {
	const parsed = registerSchema.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
	}
	try {
		const { name, email, password, role } = parsed.data;
		const existing = await User.findOne({ where: { email } });
		if (existing) return res.status(409).json({ error: 'Email already registered' });
		const passwordHash = await hashPassword(password);

		let desiredRole = 'teacher';
		if (role === 'admin') {
			const adminsCount = await User.count({ where: { role: 'admin' } });
			desiredRole = adminsCount === 0 ? 'admin' : 'teacher';
		}

		const user = await User.create({ name, email, passwordHash, role: desiredRole });
		return res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
	} catch (err) {
		return res.status(500).json({ error: 'Registration failed', details: err.message });
	}
};

const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

export const login = async (req, res) => {
	const parsed = loginSchema.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
	}
	const { email, password } = parsed.data;
	const user = await User.findOne({ where: { email } });
	if (!user) return res.status(401).json({ error: 'Invalid credentials' });
	const ok = await comparePassword(password, user.passwordHash);
	if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
	const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwt.secret, { expiresIn: config.jwt.expire });
	return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};

export default { register, login };



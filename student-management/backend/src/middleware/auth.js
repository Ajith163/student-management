import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { User } from '../models/index.js';

export const authenticate = async (req, res, next) => {
	try {
		const authHeader = req.headers.authorization || '';
		const token = authHeader.startsWith('Bearer ')
			? authHeader.substring(7)
			: null;
		if (!token) {
			return res.status(401).json({ error: 'Unauthorized' });
		}
		const payload = jwt.verify(token, config.jwt.secret);
		req.user = payload;
		const user = await User.findByPk(payload.id);
		if (!user) return res.status(401).json({ error: 'Unauthorized' });
		req.user.role = user.role;
		next();
	} catch (err) {
		return res.status(401).json({ error: 'Unauthorized' });
	}
};

export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
	if (!req.user || !allowedRoles.includes(req.user.role)) {
		return res.status(403).json({ error: 'Forbidden' });
	}
	return next();
};

export default { authenticate, authorizeRoles };








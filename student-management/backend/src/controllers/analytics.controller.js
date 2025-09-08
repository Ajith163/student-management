import { fn, col } from 'sequelize';
import { Student } from '../models/index.js';

export const summary = async (_req, res) => {
	const total = await Student.count();
	const perClassRows = await Student.findAll({
		attributes: ['className', [fn('COUNT', col('id')), 'count']],
		group: ['className'],
		order: [[col('className'), 'ASC']],
	});
	const perClass = perClassRows.map((r) => ({ className: r.className, count: Number(r.get('count')) }));
	const genderRows = await Student.findAll({
		attributes: ['gender', [fn('COUNT', col('id')), 'count']],
		group: ['gender'],
		order: [[col('gender'), 'ASC']],
	});
	const gender = genderRows.map((r) => ({ gender: r.gender, count: Number(r.get('count')) }));
	return res.json({ total, perClass, gender });
};

export default { summary };








import { z } from 'zod';
import { Op } from 'sequelize';
import xlsx from 'xlsx';
import { Student, AuditLog } from '../models/index.js';

const isValidDateOnly = (v) => {
	if (v === undefined || v === null || v === '') return true;
	// Accept YYYY-MM-DD only
	return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
};

const studentSchema = z.object({
	rollNumber: z.string().min(1),
	firstName: z.string().min(1),
	lastName: z.string().min(1),
	email: z.string().email().nullable().optional(),
	className: z.string().min(1),
	gender: z.enum(['male', 'female', 'other']),
	dateOfBirth: z.string().optional().refine(isValidDateOnly, { message: 'Invalid date format' }),
});

export const listStudents = async (req, res) => {
	const { page = '1', limit = '10', q = '', className } = req.query;
	const pageNum = Math.max(parseInt(page, 10) || 1, 1);
	const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
	const where = {};
	if (q) {
		where[Op.or] = [
			{ firstName: { [Op.like]: `%${q}%` } },
			{ lastName: { [Op.like]: `%${q}%` } },
		];
	}
	if (className) where.className = className;
	const { rows, count } = await Student.findAndCountAll({
		where,
		order: [['id', 'DESC']],
		offset: (pageNum - 1) * pageSize,
		limit: pageSize,
	});
	return res.json({ data: rows, page: pageNum, limit: pageSize, total: count });
};

export const getStudent = async (req, res) => {
	const { id } = req.params;
	const student = await Student.findByPk(id);
	if (!student) return res.status(404).json({ error: 'Not found' });
	return res.json(student);
};

export const createStudent = async (req, res) => {
	try {
		const parsed = studentSchema.safeParse(req.body);
		if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
		const payload = parsed.data;
		// Normalize empty/invalid date to null (DATEONLY accepts null)
		if (payload.dateOfBirth === '' || payload.dateOfBirth === 'Invalid date' || payload.dateOfBirth === undefined) payload.dateOfBirth = null;
		if (req.file) payload.photoUrl = `/uploads/${req.file.filename}`;
		const student = await Student.create(payload);
		await AuditLog.create({ userId: req.user.id, action: 'create', entity: 'Student', entityId: student.id, changes: payload });
		return res.status(201).json(student);
	} catch (err) {
		return res.status(500).json({ error: 'Failed to create student', message: err.message });
	}
};

export const updateStudent = async (req, res) => {
	try {
		const { id } = req.params;
		const parsed = studentSchema.partial().safeParse(req.body);
		if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
		const student = await Student.findByPk(id);
		if (!student) return res.status(404).json({ error: 'Not found' });
		const updates = parsed.data;
		if (updates.dateOfBirth === '' || updates.dateOfBirth === 'Invalid date') updates.dateOfBirth = null;
		if (req.file) updates.photoUrl = `/uploads/${req.file.filename}`;
		const before = student.toJSON();
		await student.update(updates);
		await AuditLog.create({ userId: req.user.id, action: 'update', entity: 'Student', entityId: student.id, changes: { before, after: student.toJSON() } });
		return res.json(student);
	} catch (err) {
		return res.status(500).json({ error: 'Failed to update student', message: err.message });
	}
};

export const deleteStudent = async (req, res) => {
	const { id } = req.params;
	const student = await Student.findByPk(id);
	if (!student) return res.status(404).json({ error: 'Not found' });
	await student.destroy();
	await AuditLog.create({ userId: req.user.id, action: 'delete', entity: 'Student', entityId: Number(id), changes: student.toJSON() });
	return res.json({ ok: true });
};

export const exportStudents = async (_req, res) => {
	const students = await Student.findAll();
	const data = students.map((s) => ({
		rollNumber: s.rollNumber,
		firstName: s.firstName,
		lastName: s.lastName,
		email: s.email,
		className: s.className,
		gender: s.gender,
		dateOfBirth: s.dateOfBirth,
	}));
	const worksheet = xlsx.utils.json_to_sheet(data);
	const workbook = xlsx.utils.book_new();
	xlsx.utils.book_append_sheet(workbook, worksheet, 'Students');
	const out = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
	res.setHeader('Content-Disposition', 'attachment; filename="students.xlsx"');
	res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
	return res.send(out);
};

export const exportTemplate = async (_req, res) => {
	const data = [{ rollNumber: '', firstName: '', lastName: '', email: '', className: '', gender: 'male', dateOfBirth: 'YYYY-MM-DD' }];
	const worksheet = xlsx.utils.json_to_sheet(data);
	const workbook = xlsx.utils.book_new();
	xlsx.utils.book_append_sheet(workbook, worksheet, 'Template');
	const out = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
	res.setHeader('Content-Disposition', 'attachment; filename="students_template.xlsx"');
	res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
	return res.send(out);
};

export const importStudents = async (req, res) => {
	if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
	const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
	const sheetName = workbook.SheetNames[0];
	const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
	const created = [];
	const skipped = [];
	for (const row of rows) {
		const parsed = studentSchema.safeParse({
			rollNumber: String(row.rollNumber || '').trim(),
			firstName: String(row.firstName || '').trim(),
			lastName: String(row.lastName || '').trim(),
			email: row.email ? String(row.email).trim() : null,
			className: String(row.className || '').trim(),
			gender: String(row.gender || '').trim().toLowerCase(),
			dateOfBirth: row.dateOfBirth ? String(row.dateOfBirth) : undefined,
		});
		if (!parsed.success) {
			skipped.push({ row, reason: 'validation' });
			continue;
		}
		const exists = await Student.findOne({ where: { rollNumber: parsed.data.rollNumber } });
		if (exists) {
			skipped.push({ row, reason: 'duplicate' });
			continue;
		}
		const student = await Student.create(parsed.data);
		created.push(student);
	}
	if (created.length > 0) {
		await AuditLog.create({ userId: req.user.id, action: 'create', entity: 'Student', entityId: 0, changes: { importCount: created.length } });
	}
	return res.json({ created: created.length, skipped: skipped.length, details: { skipped } });
};

export default {
	listStudents,
	getStudent,
	createStudent,
	updateStudent,
	deleteStudent,
	exportStudents,
	exportTemplate,
	importStudents,
};



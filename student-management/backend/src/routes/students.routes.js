import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
	listStudents,
	getStudent,
	createStudent,
	updateStudent,
	deleteStudent,
	exportStudents,
	exportTemplate,
	importStudents,
} from '../controllers/students.controller.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
	filename: (_req, file, cb) => {
		const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
		const ext = path.extname(file.originalname);
		cb(null, `${unique}${ext}`);
	},
});

const upload = multer({ storage });
const excelUpload = multer({ storage: multer.memoryStorage() });

const router = Router();

router.get('/', authenticate, listStudents);
router.get('/export/xlsx', authenticate, exportStudents);
router.get('/template/xlsx', authenticate, authorizeRoles('admin'), exportTemplate);
router.post('/import/xlsx', authenticate, authorizeRoles('admin'), excelUpload.single('file'), importStudents);
router.get('/:id', authenticate, getStudent);

// Create allowed for any authenticated role
router.post('/', authenticate, authorizeRoles('admin'), upload.single('photo'), createStudent);
router.put('/:id', authenticate, authorizeRoles('admin'), upload.single('photo'), updateStudent);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteStudent);

export default router;



// app.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/index.js';
import { sequelize } from './models/index.js';
import config from './config/config.js';

const app = express();

// Middlewares
app.use(cors({
	origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
	credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Database health check
app.get('/api/health/db', async (_req, res) => {
	try {
		await sequelize.authenticate();
		return res.json({
			status: 'ok',
			dialect: sequelize.getDialect(),
			host: config.database.host,
			port: config.database.port,
			name: config.database.name,
		});
	} catch (err) {
		return res.status(500).json({ status: 'error', message: err.message });
	}
});

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api', apiRouter);

// Not found handler
app.use((req, res) => res.status(404).json({ message: 'Not Found' }));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
	const status = err.status || 500;
	res.status(status).json({ message: err.message || 'Internal Server Error' });
});

export default app;

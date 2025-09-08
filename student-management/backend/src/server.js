// server.js
import 'dotenv/config';
import http from 'http';
import app from './app.js';
import config from './config/config.js';
import { sequelize, User } from './models/index.js';
import { hashPassword } from './utils/password.js';

const startServer = async () => {
	try {
		// Connect & sync database
		await sequelize.authenticate();
		await sequelize.sync({
			force: process.env.DB_SYNC_FORCE === 'true',
			alter: process.env.DB_SYNC_ALTER === 'true',
		});

		console.log('[DB Connected]', {
			dialect: sequelize.getDialect(),
			host: config.database.host,
			port: config.database.port,
			name: config.database.name,
		});

		// Seed default admin if none exists
		const adminExists = await User.count({ where: { role: 'admin' } });
		if (adminExists === 0) {
			const email = process.env.ADMIN_EMAIL || 'admin@example.com';
			const password = process.env.ADMIN_PASSWORD || 'Admin@123';
			const name = process.env.ADMIN_NAME || 'Admin';

			const passwordHash = await hashPassword(password);
			await User.create({ name, email, passwordHash, role: 'admin' });

			console.log(`[Seed] Default admin created: ${email}`);
		}

		// Start HTTP server
		const port = Number(config.server.port) || 4000;
		const server = http.createServer(app);

		server.listen(port, () => {
			console.log(`🚀 Server running at http://localhost:${port}`);
		});
	} catch (error) {
		console.error('❌ Failed to start server:', error.message);
		process.exit(1);
	}
};

startServer();

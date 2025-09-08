import { Sequelize } from "sequelize";
import config from "./config.js";

const sequelize = new Sequelize(
	config.database.name,
	config.database.user,
	config.database.password,
	{
		host: config.database.host,
		port: Number(config.database.port) || 3306,
		dialect: config.database.dialect || 'mysql',
		logging: false,
		pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
		define: { timestamps: true, underscored: false },
	}
);

export default sequelize;


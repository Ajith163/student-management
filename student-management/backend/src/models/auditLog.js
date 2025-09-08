import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const AuditLog = sequelize.define(
	'AuditLog',
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		userId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		action: {
			type: DataTypes.ENUM('create', 'update', 'delete'),
			allowNull: false,
		},
		entity: {
			type: DataTypes.STRING(60),
			allowNull: false,
		},
		entityId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		changes: {
			type: DataTypes.JSON,
			allowNull: true,
		},
	},
	{
		indexes: [
			{ fields: ['userId'] },
			{ fields: ['entity', 'entityId'] },
		],
	},
);

export default AuditLog;





import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const Student = sequelize.define(
	'Student',
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		rollNumber: {
			type: DataTypes.STRING(50),
			allowNull: false,
			unique: true,
		},
		firstName: {
			type: DataTypes.STRING(100),
			allowNull: false,
		},
		lastName: {
			type: DataTypes.STRING(100),
			allowNull: false,
		},
		email: {
			type: DataTypes.STRING(160),
			allowNull: true,
			validate: { isEmail: true },
		},
		className: {
			type: DataTypes.STRING(50),
			allowNull: false,
		},
		gender: {
			type: DataTypes.ENUM('male', 'female', 'other'),
			allowNull: false,
		},
		dateOfBirth: {
			type: DataTypes.DATEONLY,
			allowNull: true,
		},
		photoUrl: {
			type: DataTypes.STRING(255),
			allowNull: true,
		},
	},
	{
		indexes: [
			{ unique: true, fields: ['rollNumber'] },
			{ fields: ['className'] },
			{ fields: ['firstName', 'lastName'] },
		],
	},
);

export default Student;





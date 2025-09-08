import sequelize from '../config/database.js';
import { User } from './user.js';
import { Student } from './student.js';
import { AuditLog } from './auditLog.js';

// Associations
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

export { sequelize, User, Student, AuditLog };








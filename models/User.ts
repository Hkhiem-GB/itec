// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '@/types/user';

export interface IUser extends Document {
    username: string;
    email: string;
    passwordHash: string; // Sẽ được mã hóa
    role: UserRole;
    avatar?: string;
    team?: string;
    status: 'active' | 'banned';
}

const UserSchema: Schema = new Schema(
    {
        username: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true },
        passwordHash: { type: String },
        role: {
            type: String,
            enum: ['guest', 'member', 'admin'],
            default: 'guest'
        },
        position: {
            type: String,
            enum: ['Chủ nhiệm', 'Phó chủ nhiệm', 'Ủy viên', 'Thành viên', 'Cựu chủ nhiệm', 'Khách'],
            default: 'Khách'
        },
        avatar: {
            type: String,
            default: ""
        },
        team: { type: String },
        status: { type: String, enum: ['active', 'banned'], default: 'active' },
        resetToken: { type: String, default: null },
        resetTokenExpiry: { type: Date, default: null },
        isTempPassword: { type: Boolean, default: false }, // Đánh dấu pass tạm
        tempPasswordExpiry: { type: Date, default: null },   // Ngày hết hạn
    },
    { timestamps: true } // Tự động thêm createdAt và updatedAt
);

// Tránh lỗi tạo lại model trong môi trường dev của Next.js
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
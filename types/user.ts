// types/user.ts

// Khai báo các quyền hợp lệ
export type UserRole = 'guest' | 'member' | 'admin';

// Interface cơ bản cho mọi user (hiển thị ở giao diện người dùng)
export interface BaseUser {
    _id: string;
    username: string;
    avatar?: string;
    role: UserRole;
    team?: string; // Tên đội tuyển trong CLB (nếu có)
}

// Interface mở rộng cho Admin (chứa các trường nhạy cảm)
export interface AdminUser extends BaseUser {
    email: string;
    phoneNumber?: string;
    status: 'active' | 'banned';
    createdAt: Date | string;
}
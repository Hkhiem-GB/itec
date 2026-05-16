import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { auth } from "@/auth";
import UserManagerClient from "./UserManagerClient";

async function getUsers() {
    await connectDB();
    const rawUsers = await User.find().sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(rawUsers));
}

export default async function UsersManagement() {
    const session = await auth();
    // Lấy role hiện tại của người đang đăng nhập (mặc định là member nếu lỗi)
    const currentUserRole = (session?.user as any)?.role || "member";

    const users = await getUsers() as any[];

    return (
        <UserManagerClient users={users} currentUserRole={currentUserRole} />
    );
}
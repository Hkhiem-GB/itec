// app/api/register/route.ts
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        const { username, email, password } = await req.json();

        // 1. Kiểm tra xem dữ liệu có bị trống không
        if (!username || !email || !password) {
            return NextResponse.json({ message: "Vui lòng điền đầy đủ thông tin" }, { status: 400 });
        }

        await connectDB();

        // 2. Kiểm tra xem email hoặc username đã tồn tại trong CLB chưa
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return NextResponse.json({ message: "Email hoặc Tên hiển thị đã được sử dụng" }, { status: 400 });
        }

        // 3. Mã hóa mật khẩu (Rất quan trọng để bảo mật)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Tạo User mới (Mặc định sẽ có role là 'member' như ta đã set trong Model)
        const newUser = await User.create({
            username,
            email,
            passwordHash: hashedPassword,
        });

        return NextResponse.json({ message: "Đăng ký thành công!", user: newUser }, { status: 201 });

    } catch (error) {
        console.error("Lỗi đăng ký:", error);
        return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
    }
}
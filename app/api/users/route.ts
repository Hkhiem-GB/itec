import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { auth } from "@/auth";

export async function POST(req: Request) {
    try {
        const session = await auth();
        // Kiểm tra quyền Admin
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: "Bạn không có quyền thực hiện hành động này!" }, { status: 403 });
        }

        await connectDB();
        const body = await req.json();
        const { username, email, role } = body;
        let { position } = body;

        if (!username || !email) {
            return NextResponse.json({ error: "Họ tên và Email là bắt buộc." }, { status: 400 });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: "Email này đã được sử dụng." }, { status: 400 });
        }

        // 1. CHUẨN HÓA DỮ LIỆU TRƯỚC (Chạy cái này trước tiên)
        if (role === 'guest') {
            position = 'Khách';
        } else if (position === 'Khách') {
            position = 'Thành viên';
        }

        // 2. XỬ LÝ NGHIỆP VỤ (Lúc này biến position đã được lọc sạch sẽ và an toàn)
        if (position === 'Chủ nhiệm') {
            await User.updateMany(
                { position: 'Chủ nhiệm' },
                { position: 'Cựu chủ nhiệm', role: 'member' }
            );
        }

        const newUser = await User.create({
            username,
            email,
            role: role || 'guest',
            position: position || 'Khách',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random`,
            status: 'active'
        });

        return NextResponse.json({ success: true, user: newUser }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi máy chủ khi thêm thành viên." }, { status: 500 });
    }
}
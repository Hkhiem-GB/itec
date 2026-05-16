import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Report from "@/models/Report";
import User from "@/models/User";
import { auth } from "@/auth";

export async function POST(req: Request) {
    try {
        const session = await auth();
        // Bắt buộc phải đăng nhập
        if (!session || !session.user?.email) {
            return NextResponse.json({ error: "Bạn cần đăng nhập để gửi báo cáo!" }, { status: 401 });
        }

        await connectDB();
        const body = await req.json();

        // CÁCH SỬA LUÔN ĐÚNG: Tìm user trong DB dựa theo email đang đăng nhập
        const currentUser = await User.findOne({ email: session.user.email });
        if (!currentUser) {
            return NextResponse.json({ error: "Không tìm thấy thông tin tài khoản của bạn." }, { status: 404 });
        }

        // Gắn chính xác _id của user vào báo cáo
        const reportData = {
            ...body,
            reporterId: currentUser._id
        };

        const newReport = await Report.create(reportData);
        return NextResponse.json({ success: true, report: newReport }, { status: 201 });
    } catch (error) {
        console.error("Lỗi tạo báo cáo:", error);
        return NextResponse.json({ error: "Lỗi hệ thống khi gửi báo cáo." }, { status: 500 });
    }
}
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const q = searchParams.get("q");

        // Nếu không có từ khóa hoặc từ khóa quá ngắn, trả về mảng rỗng
        if (!q || q.trim().length < 2) {
            return NextResponse.json([]);
        }

        await connectDB();

        // Tìm kiếm không phân biệt hoa thường ($options: "i")
        // ở cả username hoặc email
        const users = await User.find({
            $or: [
                { username: { $regex: q, $options: "i" } },
                { email: { $regex: q, $options: "i" } }
            ]
        })
            .select("username email avatar role") // Chỉ lấy các trường cần thiết cho UI
            .limit(5); // Chỉ lấy 5 người để giao diện gọn gàng

        return NextResponse.json(users);

    } catch (error: any) {
        console.error("Lỗi API Search User:", error);
        return NextResponse.json({ error: "Lỗi Server" }, { status: 500 });
    }
}
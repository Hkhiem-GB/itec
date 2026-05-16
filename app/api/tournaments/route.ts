import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Tournament from "@/models/Tournament";
import { auth } from "@/auth";

export async function POST(req: Request) {
    try {
        const session = await auth();
        // Chặn nếu không phải admin
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const body = await req.json();

        // Kiểm tra logic ngày tháng
        if (new Date(body.startDate) > new Date(body.endDate)) {
            return NextResponse.json({ error: "Ngày bắt đầu không thể sau ngày kết thúc!" }, { status: 400 });
        }

        const newTournament = await Tournament.create(body);
        return NextResponse.json({ success: true, tournament: newTournament }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Lỗi khi tạo giải đấu." }, { status: 500 });
    }
}
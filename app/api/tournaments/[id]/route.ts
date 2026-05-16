import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Tournament from "@/models/Tournament";
import { auth } from "@/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const body = await req.json();
        const { id } = await params;

        // Kiểm tra logic ngày tháng
        if (new Date(body.startDate) > new Date(body.endDate)) {
            return NextResponse.json({ error: "Ngày bắt đầu không thể sau ngày kết thúc!" }, { status: 400 });
        }

        const updatedTournament = await Tournament.findByIdAndUpdate(id, body, { returnDocument: 'after' });
        if (!updatedTournament) return NextResponse.json({ error: "Không tìm thấy giải đấu" }, { status: 404 });

        return NextResponse.json({ success: true, tournament: updatedTournament });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi cập nhật." }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        await connectDB();
        const { id } = await params;

        await Tournament.findByIdAndDelete(id);
        // Lưu ý: Sau này khi có bảng Team, khi xóa giải đấu sẽ phải xóa luôn cả các Team thuộc giải này (Cascade Delete)

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi khi xóa." }, { status: 500 });
    }
}
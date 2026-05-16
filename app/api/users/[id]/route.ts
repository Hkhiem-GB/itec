import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { auth } from "@/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin')
            return NextResponse.json({ error: "Không đủ thẩm quyền" }, { status: 403 });

        await connectDB();
        const body = await req.json();

        // GIẢI QUYẾT LỖI NEXT.JS 15: Mở khóa params bằng await
        const { id } = await params;

        // --- RÀNG BUỘC ROLE VÀ CHỨC VỤ ---
        if (body.role === 'guest') {
            body.position = 'Khách';
        } else if (body.role !== 'guest' && body.position === 'Khách') {
            body.position = 'Thành viên';
        }

        // LOGIC CHUYỂN GIAO QUYỀN LỰC
        if (body.position === 'Chủ nhiệm') {
            const currentPresident = await User.findOne({
                position: 'Chủ nhiệm',
                _id: { $ne: id } // Thay params.id thành id
            });

            if (currentPresident) {
                await User.findByIdAndUpdate(currentPresident._id, {
                    position: 'Cựu chủ nhiệm',
                    role: 'member'
                });
            }
        }

        // GIẢI QUYẾT CẢNH BÁO MONGOOSE: Thay { new: true } thành { returnDocument: 'after' }
        const updated = await User.findByIdAndUpdate(id, body, { returnDocument: 'after' });

        return NextResponse.json({ success: true, user: updated });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi cập nhật." }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin')
            return NextResponse.json({ error: "Không đủ thẩm quyền" }, { status: 403 });

        await connectDB();

        // GIẢI QUYẾT LỖI NEXT.JS 15
        const { id } = await params;

        await User.findByIdAndDelete(id); // Thay params.id thành id

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi xóa." }, { status: 500 });
    }
}
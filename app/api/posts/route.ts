import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import { auth } from "@/auth";

// Xóa bài viết
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: "Bạn không có quyền!" }, { status: 401 });
        }
        await connectDB();
        await Post.findByIdAndDelete(params.id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi khi xóa bài viết." }, { status: 500 });
    }
}

// Cập nhật bài viết
export async function PUT(req: Request, { params }: { params: { id: string } }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: "Bạn không có quyền!" }, { status: 401 });
        }
        await connectDB();
        const body = await req.json();

        // Kiểm tra slug trùng (trừ chính nó)
        const existing = await Post.findOne({ slug: body.slug, _id: { $ne: params.id } });
        if (existing) return NextResponse.json({ error: "Đường dẫn đã tồn tại!" }, { status: 400 });

        const updated = await Post.findByIdAndUpdate(params.id, body, { new: true });
        return NextResponse.json({ success: true, post: updated });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi cập nhật." }, { status: 500 });
    }
}
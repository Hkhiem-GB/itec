import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import { auth } from "@/auth";

// 1. GET: Lấy dữ liệu của 1 bài viết để đổ vào Form Sửa
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    await connectDB();

    // Mở khóa params cho Next.js 15
    const { id } = await params;

    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: "Không tìm thấy bài viết" }, { status: 404 });
    return NextResponse.json(post);
}

// 2. PUT: Cập nhật bài viết khi ấn Lưu
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        await connectDB();
        const body = await req.json();

        // Mở khóa params
        const { id } = await params;

        // Kiểm tra slug trùng lặp (ngoại trừ chính nó)
        const existingPost = await Post.findOne({ slug: body.slug, _id: { $ne: id } });
        if (existingPost) return NextResponse.json({ error: "Đường dẫn (Slug) này đã được bài viết khác sử dụng!" }, { status: 400 });

        // Cập nhật { returnDocument: 'after' } thay vì { new: true }
        const updatedPost = await Post.findByIdAndUpdate(id, body, { returnDocument: 'after' });
        return NextResponse.json({ success: true, post: updatedPost });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi cập nhật." }, { status: 500 });
    }
}

// 3. DELETE: Xóa bài viết
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session || (session.user as any)?.role !== 'admin') return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        await connectDB();

        // Mở khóa params
        const { id } = await params;

        await Post.findByIdAndDelete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Lỗi khi xóa." }, { status: 500 });
    }
}
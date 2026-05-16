import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        await connectDB();
        const body = await req.json();
        const { type, data } = body;

        const user = await User.findOne({ email: session.user.email });
        if (!user) return NextResponse.json({ error: "Không tìm thấy người dùng" }, { status: 404 });

        // --- XỬ LÝ THEO TỪNG LOẠI CẬP NHẬT ---
        switch (type) {
            case "profile":
                user.username = data.username;
                user.position = data.position;

                // --- LOGIC XỬ LÝ AVATAR CHUẨN ---
                let finalAvatarUrl = data.avatar; // Nhận từ frontend gửi lên

                // Nếu là ảnh mới (Base64) thì upload lên ImgBB
                if (finalAvatarUrl && finalAvatarUrl.startsWith("data:image")) {
                    const apiKey = process.env.IMGBB_API_KEY;
                    if (apiKey) {
                        const formData = new FormData();
                        formData.append("image", finalAvatarUrl.split(",")[1]);

                        const uploadRes = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
                            method: "POST",
                            body: formData
                        });
                        const uploadData = await uploadRes.json();
                        if (uploadData.success) {
                            finalAvatarUrl = uploadData.data.url;
                        }
                    }
                }

                // Gán đúng tên trường trong Model (avatar chứ không phải avata)
                user.avatar = finalAvatarUrl;
                break;

            case "security":
                // Kiểm tra mật khẩu cũ
                const isMatch = await bcrypt.compare(data.oldPassword, user.passwordHash);
                if (!isMatch) return NextResponse.json({ error: "Mật khẩu hiện tại không đúng" }, { status: 400 });

                user.passwordHash = await bcrypt.hash(data.newPassword, 10);
                break;

            case "notifications":
                // Cập nhật cài đặt thông báo (giữ nguyên các cài đặt khác nếu có)
                user.settings = {
                    ...user.settings,
                    notifications: data
                };
                break;

            default:
                return NextResponse.json({ error: "Loại yêu cầu không hợp lệ" }, { status: 400 });
        }

        // Lưu thay đổi vào MongoDB
        await user.save();

        return NextResponse.json({
            success: true,
            message: "Cập nhật thông tin thành công!"
        });

    } catch (error: any) {
        console.error("Lỗi API Update User:", error);
        return NextResponse.json(
            { error: "Lỗi hệ thống: " + error.message },
            { status: 500 }
        );
    }
}
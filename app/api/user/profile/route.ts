//api/user/profile/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth"; // Đường dẫn tới file auth.ts của bạn
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

interface UpdateFields {
    username?: string;
    bio?: string;
    avatar?: string;
}
// ==========================================
// 1. LẤY THÔNG TIN PROFILE (GET)
// ==========================================
export async function GET() {
    try {
        // Trong v5, gọi auth() là lấy được session ngay tại Server
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json({ message: "Bạn cần đăng nhập để thực hiện thao tác này" }, { status: 401 });
        }

        await connectDB();

        // Tìm user dựa trên email lấy từ session
        const user = await User.findOne({ email: session.user.email }).select("-passwordHash");

        if (!user) {
            return NextResponse.json({ message: "Không tìm thấy người dùng" }, { status: 404 });
        }

        return NextResponse.json(user, { status: 200 });
    } catch (error) {
        console.error("Lỗi API Profile (GET):", error);
        return NextResponse.json({ message: "Lỗi Server nội bộ" }, { status: 500 });
    }
}

// ==========================================
// 2. CẬP NHẬT THÔNG TIN PROFILE (PUT)
// ==========================================
export async function PUT(req: Request) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json({ message: "Phiên đăng nhập hết hạn" }, { status: 401 });
        }

        const { username, bio, avatar } = await req.json();

        // Kiểm tra dữ liệu đầu vào cơ bản
        if (!username || username.trim().length < 2) {
            return NextResponse.json({ message: "Tên hiển thị quá ngắn" }, { status: 400 });
        }

        await connectDB();
        let finalAvatarUrl = avatar;
        const updateFields: UpdateFields = {};

        // Nếu chuỗi gửi lên là Base64 (nghĩa là user vừa chọn ảnh mới)
        if (avatar && avatar.startsWith("data:image")) {
            const apiKey = process.env.IMGBB_API_KEY;

            if (!apiKey) {
                return NextResponse.json({ message: "Thiếu cấu hình ImgBB API Key" }, { status: 500 });
            }
            const formData = new FormData();
            // Cắt bỏ phần đầu "data:image/jpeg;base64," chỉ lấy ruột
            formData.append("image", avatar.split(",")[1]);

            // Gọi API upload (Thay khóa API của bạn vào nếu dùng thật)
            const uploadRes = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
                method: "POST",
                body: formData
            });
            const uploadData = await uploadRes.json();

            if (uploadData.success) {
                finalAvatarUrl = uploadData.data.url; // Đây là cái URL xịn (https://i.ibb.co/...)
            }
        }

        // Cập nhật thông tin
        const updatedUser = await User.findOneAndUpdate(
            { email: session.user.email },
            {
                username: username,
                bio: bio,
                avatar: finalAvatarUrl // Chỉ lưu URL siêu ngắn vào DB
            },
            { new: true }
        ).select("-passwordHash");

        return NextResponse.json({
            message: "Cập nhật hồ sơ thành công",
            user: updatedUser,
            avatarUrl: finalAvatarUrl
        }, { status: 200 });

    } catch (error) {
        console.error("Lỗi API Profile (PUT):", error);
        return NextResponse.json({ message: "Lỗi khi cập nhật dữ liệu" }, { status: 500 });
    }
}
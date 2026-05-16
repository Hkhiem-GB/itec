import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import UserModel from "@/models/User";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
    try {
        const session = await auth();
        if (!session || !session.user) {
            return NextResponse.json({ message: "Chưa đăng nhập" }, { status: 401 });
        }

        const { currentPassword, newPassword } = await req.json();

        // 1. Kiểm tra dữ liệu đầu vào
        if (!currentPassword || !newPassword || newPassword.length < 6) {
            return NextResponse.json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự." }, { status: 400 });
        }

        await connectDB();
        const user = await UserModel.findOne({ email: session.user.email });

        if (!user) {
            return NextResponse.json({ message: "Không tìm thấy tài khoản." }, { status: 404 });
        }

        // 2. Chặn đổi mật khẩu nếu user dùng Google/Facebook (không có password)
        if (!user.passwordHash) {
            return NextResponse.json({ message: "Tài khoản liên kết Google/Facebook không sử dụng mật khẩu." }, { status: 400 });
        }

        // 3. Xác thực mật khẩu cũ (hoặc mật khẩu tạm)
        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) {
            return NextResponse.json({ message: "Mật khẩu hiện tại không chính xác." }, { status: 400 });
        }

        // 4. Mã hóa mật khẩu mới
        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);

        // 5. Cập nhật vào Database và XÓA TRẠNG THÁI MẬT KHẨU TẠM
        user.passwordHash = hashedNewPassword;
        user.isTempPassword = false;
        user.tempPasswordExpiry = null;

        await user.save();

        return NextResponse.json({ message: "Đổi mật khẩu thành công!" }, { status: 200 });

    } catch (error) {
        console.error("Change Password Error:", error);
        return NextResponse.json({ message: "Lỗi hệ thống khi đổi mật khẩu." }, { status: 500 });
    }
}
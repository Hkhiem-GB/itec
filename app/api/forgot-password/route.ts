import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";

// Hàm tạo mật khẩu ngẫu nhiên (chữ và số)
function generateRandomPassword(length: number) {
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let retVal = "";
    for (let i = 0; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return retVal;
}

export async function POST(req: Request) {
    try {
        const { email } = await req.json();
        await connectDB();

        const user = await User.findOne({ email });
        if (!user) {
            return NextResponse.json({ message: "Email không tồn tại!" }, { status: 404 });
        }

        // 1. Tạo mật khẩu ngẫu nhiên 10 ký tự
        const tempPassword = generateRandomPassword(10);

        // 2. Thiết lập thời gian hết hạn (7 ngày kể từ bây giờ)
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7);

        // 3. Mã hóa và lưu vào DB
        const salt = await bcrypt.genSalt(10);
        const hashedTempPassword = await bcrypt.hash(tempPassword, salt);

        user.passwordHash = hashedTempPassword;
        user.isTempPassword = true;           // Đánh dấu đây là pass tạm
        user.tempPasswordExpiry = expiryDate; // Lưu hạn 7 ngày
        await user.save();

        // 4. Gửi mail
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: `"ITEC Esports Admin" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Mật khẩu tạm thời (Hiệu lực 7 ngày)",
            html: `
                <div style="background-color: #0c0a09; color: #ffffff; padding: 40px; font-family: sans-serif; border-radius: 15px; border: 1px solid #292524;">
                    <h2 style="color: #ef4444; text-transform: uppercase;">Mật khẩu tạm thời mới</h2>
                    <p>Chào <strong>${user.username}</strong>, bạn vừa yêu cầu khôi phục quyền truy cập.</p>
                    
                    <div style="background-color: #1c1917; padding: 20px; border-radius: 10px; border: 1px solid #444; margin: 20px 0; text-align: center;">
                        <span style="font-size: 28px; font-weight: bold; color: #fff; letter-spacing: 3px;">${tempPassword}</span>
                    </div>

                    <p style="font-size: 14px; color: #a8a29e;">
                        🚨 <strong>Lưu ý:</strong> Mật khẩu này có hiệu lực trong vòng <strong>7 ngày</strong>. 
                        Sau khi đăng nhập thành công, hãy vào phần Cài đặt để đổi mật khẩu cá nhân của bạn.
                    </p>
                </div>
            `,
        });

        return NextResponse.json({ message: "Đã gửi mật khẩu tạm 7 ngày vào email!" });
    } catch (error) {
        return NextResponse.json({ message: "Lỗi hệ thống!" }, { status: 500 });
    }
}
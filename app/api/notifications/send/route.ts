import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { mode, recipientEmail, subject, message } = await req.json();

        if (!subject || !message) {
            return NextResponse.json({ error: "Vui lòng nhập đủ thông tin" }, { status: 400 });
        }

        let emailList: string[] = [];

        if (mode === "all") {
            // Lấy TẤT CẢ user có role = 'member' VÀ status = 'active'
            const users = await User.find({ role: "member", status: "active" }).select("email");
            emailList = users.map(u => u.email).filter(email => email);

            if (emailList.length === 0) {
                return NextResponse.json({ error: "Không có Member nào đang hoạt động!" }, { status: 404 });
            }
        } else if (mode === "individual") {
            // Chỉ gửi cho 1 người
            if (!recipientEmail) {
                return NextResponse.json({ error: "Thiếu email người nhận" }, { status: 400 });
            }

            // Có thể kiểm tra thêm xem email này có tồn tại trong hệ thống không
            const userExists = await User.findOne({ email: recipientEmail });
            if (!userExists) {
                return NextResponse.json({ error: "Không tìm thấy thành viên có email này!" }, { status: 404 });
            }

            emailList = [recipientEmail];
        } else {
            return NextResponse.json({ error: "Chế độ gửi không hợp lệ" }, { status: 400 });
        }

        // Cấu hình Nodemailer
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        // Tùy chỉnh việc gửi thư
        // Nếu gửi ALL thì nhét vào BCC để giấu email. Nếu cá nhân thì gửi thẳng vào To.
        const mailOptions: any = {
            from: `"ITEC Esports Admin" <${process.env.EMAIL_USER}>`,
            subject: `[Thông báo CLB] ${subject}`,
            html: `
        <div style="background-color: #0c0a09; color: #ffffff; padding: 40px; font-family: sans-serif; border-radius: 15px; border: 1px solid #292524;">
            <h2 style="color: #ef4444; text-transform: uppercase;">Thông báo từ hệ thống</h2>
            <p style="font-size: 16px; color: #e7e5e4;">Chào bạn, <strong>ITEC Esports</strong> vừa gửi cho bạn một thông báo mới:</p>
            
            <div style="background-color: #1c1917; padding: 25px; border-radius: 10px; border: 1px solid #444; margin: 20px 0; font-size: 15px; line-height: 1.8; color: #ffffff;">
                ${message.replace(/\n/g, '<br>')}
            </div>

            <p style="font-size: 13px; color: #a8a29e; margin-top: 30px; line-height: 1.5;">
                🚨 <strong>Lưu ý:</strong> Email này được phát sóng tự động từ trung tâm quản trị ITEC Esports. Vui lòng không trả lời trực tiếp email này.
            </p>
        </div>
    `,
        };

        if (mode === "all") {
            mailOptions.to = process.env.EMAIL_USER; // Gửi cho chính admin
            mailOptions.bcc = emailList;             // BCC toàn bộ thành viên
        } else {
            mailOptions.to = emailList[0];           // Gửi thẳng vào TO cho cá nhân
        }

        await transporter.sendMail(mailOptions);

        return NextResponse.json({
            success: true,
            message: mode === "all" ? `Đã gửi thành công đến ${emailList.length} Member!` : "Đã gửi email cá nhân thành công!"
        });

    } catch (error: any) {
        console.error("Lỗi gửi mail:", error);
        return NextResponse.json({ error: "Lỗi Server, không thể gửi email" }, { status: 500 });
    }
}
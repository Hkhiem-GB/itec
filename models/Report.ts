import mongoose, { Schema, Document } from "mongoose";

export interface IReport extends Document {
    type: "content" | "tournament" | "system"; // 3 Danh mục chúng ta vừa chốt
    title: string;          // Tiêu đề sự cố
    description: string;    // Mô tả chi tiết
    proofImage: string;     // Ảnh minh chứng (Base64 hoặc URL)
    status: "pending" | "resolved" | "dismissed"; // Trạng thái xử lý (Chờ duyệt / Đã xử lý / Bỏ qua)
    reporterId: mongoose.Types.ObjectId; // ID người gửi báo cáo (để Admin biết ai gửi)
    createdAt: Date;
    updatedAt: Date;
}

const ReportSchema = new Schema(
    {
        type: {
            type: String,
            enum: ["content", "tournament", "system"],
            required: true
        },
        title: { type: String, required: true },
        description: { type: String, required: true },
        proofImage: { type: String, default: "" }, // Không bắt buộc phải có ảnh

        status: {
            type: String,
            enum: ["pending", "resolved", "dismissed"],
            default: "pending" // Vừa gửi mặc định là Chờ xử lý
        },

        reporterId: {
            type: Schema.Types.ObjectId,
            ref: "User", // Nối với bảng User để lấy Tên, Avatar người gửi
            required: true
        },
    },
    { timestamps: true }
);

export default mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);
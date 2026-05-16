import mongoose, { Schema, Document } from "mongoose";

export interface ITeam extends Document {
    tournamentId: mongoose.Types.ObjectId; // Liên kết với bảng Tournament
    name: string; // Tên đội
    logo: string;
    contactEmail: string; // Email đội trưởng
    contactPhone: string; // SĐT đội trưởng
    status: "pending" | "approved" | "rejected"; // Chờ duyệt / Đã duyệt / Bị loại
    members: string[]; // Danh sách tên/nickname các thành viên (VD: ["Faker", "Zeus", "Oner"])
    createdAt: Date;
}

const TeamSchema = new Schema(
    {
        tournamentId: {
            type: Schema.Types.ObjectId,
            ref: "Tournament", // Nối sang bảng Giải đấu
            required: true
        },
        name: { type: String, required: true },
        logo: { type: String, default: "" },
        contactEmail: { type: String, required: true },
        contactPhone: { type: String, required: true },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending" // Mặc định khi nộp đơn là Chờ duyệt
        },
        members: [{ type: String }],
    },
    { timestamps: true }
);

export default mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);
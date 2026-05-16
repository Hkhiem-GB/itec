import mongoose, { Schema, Document } from "mongoose";

export interface ITournament extends Document {
    name: string;
    game: string; // Tên game (LoL, Valorant, FC Online...)
    banner: string;
    prizePool: string; // Tổng giải thưởng (VD: 10.000.000 VNĐ)
    status: "upcoming" | "ongoing" | "completed"; // Sắp diễn ra / Đang đá / Đã xong
    startDate: Date;
    endDate: Date;
    rules: string; // Thể thức và luật thi đấu
    createdAt: Date;
    updatedAt: Date;
}

const TournamentSchema = new Schema(
    {
        name: { type: String, required: true },
        game: { type: String, required: true },
        banner: { type: String, default: "" },
        prizePool: { type: String, default: "Đang cập nhật" },
        status: {
            type: String,
            enum: ["upcoming", "ongoing", "completed"],
            default: "upcoming"
        },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        rules: { type: String, default: "" },
    },
    { timestamps: true }
);

export default mongoose.models.Tournament || mongoose.model<ITournament>("Tournament", TournamentSchema);
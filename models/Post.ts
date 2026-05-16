// models/Post.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
    title: string;
    slug: string; // Đường dẫn thân thiện (vd: tuyen-thanh-vien-lmht)
    content: string;
    image: string;
    category: 'Sự kiện' | 'Tin tức' | 'Hoạt động';
    author: string;
    status: 'published' | 'draft';
    createdAt: Date;
    updatedAt: Date;
}

const PostSchema: Schema = new Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    image: { type: String, required: true },
    category: {
        type: String,
        enum: ['Sự kiện', 'Tin tức', 'Hoạt động'],
        default: 'Tin tức'
    },
    author: { type: String, default: "Admin" },
    status: {
        type: String,
        enum: ['published', 'draft'],
        default: 'draft'
    },
}, { timestamps: true });

export default mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('Vui lòng định nghĩa biến MONGODB_URI trong file .env.local');
}

/**
 * Sử dụng biến global để duy trì kết nối được lưu trong bộ nhớ cache qua các lần hot reload
 * trong môi trường phát triển (development).
 */
let cached = (global as any).mongoose;

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectDB() {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
        console.log("kết nối MongoDB thành công!");
    } catch (e) {
        cached.promise = null;
        console.error("Lỗi kết nối MongoDB:", e);
        throw e;
    }

    return cached.conn;
}

export default connectDB;
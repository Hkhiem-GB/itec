// app/(user)/page.tsx
import Link from "next/link";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import Image from "next/image"; // Đừng quên cấu hình domain ảnh trong next.config.js nếu dùng ảnh ngoài

// Hàm format ngày tháng để hiển thị đẹp hơn (Ví dụ: 18/04/2026)
const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

export default async function HomePage() {
    // 1. Kết nối DB và lấy dữ liệu thật
    await connectDB();

    // Lấy tất cả bài viết, sắp xếp theo ngày mới nhất (createdAt: -1)
    const posts = await Post.find({}).sort({ createdAt: -1 }).lean();

    return (
        <div className="relative min-h-screen">
            {/* LỚP ẢNH NỀN VÀ OVERLAY */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    // Bạn có thể đổi đường dẫn này thành ảnh trong thư mục public, ví dụ: "url('/bg-esports.jpg')"
                    backgroundImage: "url('/img-page.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundAttachment: "fixed" // Giúp ảnh đứng im khi bạn cuộn trang (Hiệu ứng Parallax nhẹ)
                }}
            >
                {/* Lớp phủ đen mờ (Opacity 85%) để đảm bảo chữ và thẻ bài viết vẫn nổi bật */}
                <div className="absolute inset-0 bg-zinc-900/85 backdrop-blur-[2px]"></div>
            </div>

            {/* NỘI DUNG CHÍNH (Thêm relative và z-10 để nội dung nổi lên trên ảnh nền) */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-white mb-2 tracking-wide uppercase">Tin Tức & Hoạt Động Mới Nhất</h1>
                    <div className="w-20 h-1 bg-red-600 rounded-full shadow-[0_0_10px_rgba(220,38,38,0.8)]"></div>
                </div>

                {/* 2. Hiển thị dữ liệu từ MongoDB */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {posts.length > 0 ? (
                        posts.map((post: any) => (
                            <Link href={`/post/${post._id}`} key={post._id} className="group flex flex-col bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-2xl overflow-hidden hover:border-red-500/50 transition-all duration-300">
                                {/* Ảnh Thumbnail (Ảnh Theme) */}
                                <div className="relative h-56 w-full overflow-hidden">
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                            {post.category}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-6 flex flex-col flex-grow">
                                    {/* Tự động lấy ngày từ createdAt */}
                                    <p className="text-zinc-500 text-sm mb-3">{formatDate(post.createdAt)}</p>
                                    <h2 className="text-xl font-bold text-white mb-3 group-hover:text-red-400 transition-colors line-clamp-2">
                                        {post.title}
                                    </h2>
                                    <p className="text-zinc-400 text-sm leading-relaxed mb-4 line-clamp-3 flex-grow">
                                        {post.excerpt}
                                    </p>
                                    <div className="mt-auto text-red-500 text-sm font-semibold flex items-center gap-1">
                                        Đọc tiếp <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                    </div>
                                </div>
                            </Link>
                        ))
                    ) : (
                        // Trường hợp chưa có bài viết nào trong DB
                        <div className="col-span-full text-center py-20">
                            <p className="text-zinc-500 italic">Chưa có bài viết nào được đăng.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
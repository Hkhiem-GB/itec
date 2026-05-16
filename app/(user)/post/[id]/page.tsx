// app/(user)/posts/[id]/page.tsx
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import { notFound } from "next/navigation";
import Link from "next/link";
import {Metadata} from "next";
import ShareButtons from "@/components/ShareButtons";

// Hàm lấy dữ liệu bài viết
async function getPost(id: string) {
    await connectDB();
    try {
        const post = await Post.findById(id);
        return post;
    } catch (error) {
        return null;
    }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    await connectDB();

    const post = await Post.findById(id);

    if (!post) {
        return {
            title: 'Không tìm thấy bài viết | ITEC Esports',
        };
    }

    // Bạn có thể thay domain thật của CLB vào đây sau khi đưa web lên mạng
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://itecesports.com';

    return {
        title: post.title,
        description: post.excerpt || "Đọc ngay bài viết mới nhất trên hệ thống ITEC Esports.", // Đoạn mô tả ngắn
        openGraph: {
            title: post.title,
            description: post.excerpt || "Đọc ngay bài viết mới nhất trên hệ thống ITEC Esports.",
            url: `${baseUrl}/post/${id}`,
            siteName: 'ITEC Esports Club',
            images: [
                {
                    url: post.thumbnail || '/img-page.jpg', // Hình ảnh thu nhỏ của bài viết
                    width: 1200,
                    height: 630,
                    alt: post.title,
                },
            ],
            type: 'article', // Xác định đây là một bài viết
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.excerpt,
            images: [post.thumbnail || '/img-page.jpg'],
        },
    }
}

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const post = await getPost(id);

    // Nếu không tìm thấy bài viết, hiển thị trang 404
    if (!post) {
        notFound();
    }

    return (
        <article className="max-w-4xl mx-auto px-4 py-12">
            {/* Breadcrumb & Category */}
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
                <Link href="/" className="hover:text-red-500 transition-colors">Trang chủ</Link>
                <span>/</span>
                <span className="text-indigo-500 font-semibold uppercase">{post.category}</span>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-black text-red-500 mb-6 leading-tight">
                {post.title}
            </h1>

            {/* Meta Info */}
            <div className="flex items-center gap-4 border-y border-zinc-800 py-4 mb-8">
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center font-bold text-red-500">
                    IT
                </div>
                <div>
                    <p className="text-black font-medium text-sm">{post.author}</p>
                    <p className="text-zinc-500 text-xs">Đăng ngày {new Date(post.createdAt).toLocaleDateString('vi-VN')}</p>
                </div>
            </div>

            {/* Featured Image */}
            <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden mb-10">
                <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Content */}
            <div className="prose prose-invert prose-indigo max-w-none">
                {/* Render nội dung bài viết.
            Thực tế bạn có thể dùng thư viện react-markdown hoặc dangerouslySetInnerHTML nếu nội dung là HTML */}
                <div className="text-zinc-800 leading-loose text-lg whitespace-pre-line">
                    {post.content}
                </div>
            </div>

            {/* Footer bài viết */}
            <ShareButtons />
        </article>
    );
}
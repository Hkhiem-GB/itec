"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Edit, Trash2 } from "lucide-react";

export default function PostActions({ id, slug }: { id: string, slug: string }) {
    const router = useRouter();

    const handleDelete = async () => {
        // Cửa sổ xác nhận trước khi xóa
        if (confirm("Bạn có chắc chắn muốn xóa bài viết này không? Hành động này không thể hoàn tác.")) {
            try {
                const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
                if (res.ok) {
                    alert("Đã xóa bài viết thành công!");
                    router.refresh(); // Ép Next.js tải lại danh sách bài viết ngay lập tức
                } else {
                    alert("Lỗi: Không thể xóa bài viết.");
                }
            } catch (error) {
                alert("Lỗi kết nối đến máy chủ.");
            }
        }
    };

    return (
        <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
            {/* 1. NÚT XEM: Mở tab mới sang trang của User (Sau này bạn làm trang /posts/[slug] thì nó sẽ chạy) */}
            <Link href={`/posts/${slug}`} target="_blank" className="p-2 text-zinc-500 hover:text-blue-500 transition-colors" title="Xem trước">
                <Eye size={16} />
            </Link>

            {/* 2. NÚT SỬA: Chuyển sang giao diện Edit */}
            <Link href={`/admin/posts/${id}/edit`} className="p-2 text-zinc-500 hover:text-amber-500 transition-colors" title="Chỉnh sửa">
                <Edit size={16} />
            </Link>

            {/* 3. NÚT XÓA: Gọi hàm Xóa */}
            <button onClick={handleDelete} className="p-2 text-zinc-500 hover:text-red-500 transition-colors" title="Xóa">
                <Trash2 size={16} />
            </button>
        </div>
    );
}
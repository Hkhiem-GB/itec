"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {Eye, Edit, Trash2, X, Save, Send, UploadCloud, AlertTriangle, FileWarning, RotateCw, Plus} from "lucide-react";

export default function PostManagerClient({ posts }: { posts: any[] }) {
    const router = useRouter();
    const [selectedPost, setSelectedPost] = useState<any>(null);
    const [modalType, setModalType] = useState<"view" | "edit" | "delete" | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Hàm làm mới danh sách
    const handleRefresh = () => {
        setIsRefreshing(true);
        router.refresh();
        // Giả lập độ trễ nhẹ để người dùng thấy hiệu ứng xoay
        setTimeout(() => setIsRefreshing(false), 600);
    };

    const closeModal = () => { setModalType(null); setSelectedPost(null); };

    const confirmDelete = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/posts/${selectedPost._id}`, { method: "DELETE" });
            if (res.ok) {
                toast.success("Đã xóa bài viết!");
                router.refresh();
                closeModal();
            }
        } finally { setIsLoading(false); }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch(`/api/posts/${selectedPost._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(selectedPost),
            });
            if (res.ok) {
                toast.success("Cập nhật thành công!");
                router.refresh();
                closeModal();
            } else {
                const data = await res.json();
                toast.error(data.error || "Có lỗi xảy ra!");
            }
        } catch (error) {
            toast.error("Lỗi kết nối đến máy chủ.");
        } finally { setIsLoading(false); }
    };

    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tight text-zinc-900">
                        Quản lý <span className="text-red-600">Bài viết</span>
                    </h1>
                    <p className="text-zinc-500 font-medium mt-1">Quản lý nội dung hiển thị trên trang chủ ITEC Esports.</p>
                </div>

                <div className="flex items-center gap-3">
                    {/* NÚT REFRESH MỚI */}
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-5 py-2.5 rounded-xl font-bold hover:bg-zinc-50 transition-all shadow-sm disabled:opacity-50"
                    >
                        <RotateCw size={18} className={`${isRefreshing ? "animate-spin" : ""}`} />
                        Làm mới
                    </button>

                    <Link
                        href="/admin/posts/create"
                        className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
                    >
                        <Plus size={18} /> Viết bài mới
                    </Link>
                </div>
            </div>
            {/* 1. KHỐI TABLE ĐÃ ĐƯỢC MANG VÀO ĐÂY ĐỂ ĐẢM BẢO CHUẨN HTML */}
            <div className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-widest text-zinc-500">
                            <th className="px-6 py-4 font-black">Bài viết</th>
                            <th className="px-6 py-4 font-black">Chuyên mục</th>
                            <th className="px-6 py-4 font-black">Tác giả</th>
                            <th className="px-6 py-4 font-black">Trạng thái</th>
                            <th className="px-6 py-4 font-black text-right">Thao tác</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200">
                        {posts.length > 0 ? posts.map((post) => (
                            <tr key={post._id.toString()} className="hover:bg-zinc-50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={post.image || "/placeholder.jpg"} className="w-10 h-10 rounded-lg object-cover bg-zinc-200" />
                                        <div>
                                            <p className="font-bold text-sm text-zinc-900 line-clamp-1">{post.title}</p>
                                            <p className="text-[10px] text-zinc-500 font-bold italic">/{post.slug}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4"><span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold rounded-lg">{post.category}</span></td>
                                <td className="px-6 py-4 text-sm font-bold text-zinc-500">{post.author}</td>
                                <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${post.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-400' : 'bg-amber-50 text-amber-700 border-amber-400'}`}>
                                            {post.status === 'published' ? 'Đã đăng' : 'Bản nháp'}
                                        </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-all">
                                        <button onClick={() => { setSelectedPost(post); setModalType("view"); }} className="p-2 text-zinc-500 hover:text-blue-600 transition-colors"><Eye size={16} /></button>
                                        <button onClick={() => { setSelectedPost({...post}); setModalType("edit"); }} className="p-2 text-zinc-500 hover:text-amber-500 transition-colors"><Edit size={16} /></button>
                                        <button onClick={() => { setSelectedPost(post); setModalType("delete"); }} className="p-2 text-zinc-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-20 text-center">
                                    <div className="flex flex-col items-center justify-center text-zinc-500">
                                        <FileWarning size={40} className="mb-4 opacity-20" />
                                        <p className="text-sm font-bold uppercase tracking-widest italic">Database đang trống</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 2. KHỐI MODALS NẰM TÁCH BIỆT HOÀN TOÀN KHỎI TABLE */}
            {modalType && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">

                    {/* DIALOG XÓA */}
                    {modalType === "delete" && (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
                            <div className="flex flex-col items-center text-center">
                                <div className="p-4 bg-red-50 rounded-full text-red-600 mb-4 animate-bounce">
                                    <AlertTriangle size={32} />
                                </div>
                                <h3 className="text-xl font-black uppercase text-zinc-900">Xác nhận xóa?</h3>
                                <p className="text-zinc-600 mt-2 text-sm font-medium">Bạn có chắc chắn muốn xóa bài viết <br/><span className="text-red-600 font-bold">{selectedPost?.title}</span> không?</p>
                                <div className="grid grid-cols-2 gap-3 w-full mt-8">
                                    <button onClick={closeModal} className="py-3 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-all">Hủy bỏ</button>
                                    <button onClick={confirmDelete} disabled={isLoading} className="py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">
                                        {isLoading ? "Đang xóa..." : "Đúng, xóa nó!"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* DIALOG EDIT */}
                    {modalType === "edit" && (
                        <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
                            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
                                <h2 className="text-xl font-black uppercase text-zinc-900">Sửa <span className="text-amber-500">Bài viết</span></h2>
                                <button type="button" onClick={closeModal} className="p-2 text-zinc-400 hover:text-red-600"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Tiêu đề</label>
                                            <input type="text" required value={selectedPost.title} onChange={(e) => setSelectedPost({...selectedPost, title: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-amber-500 outline-none transition-all" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Chuyên mục</label>
                                            <select value={selectedPost.category} onChange={(e) => setSelectedPost({...selectedPost, category: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-amber-500 outline-none cursor-pointer">
                                                <option value="Tin tức">Tin tức</option>
                                                <option value="Sự kiện">Sự kiện</option>
                                                <option value="Hoạt động">Hoạt động</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Ảnh đại diện</label>
                                        <div className="relative aspect-video bg-zinc-100 rounded-xl overflow-hidden border border-zinc-200 group">
                                            <img src={selectedPost.image || "/placeholder.jpg"} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <label className="cursor-pointer flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg font-bold text-xs hover:bg-amber-500 transition-colors">
                                                    <UploadCloud size={14} /> Thay đổi
                                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            const reader = new FileReader();
                                                            reader.onloadend = () => setSelectedPost({...selectedPost, image: reader.result as string});
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }} />
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Nội dung</label>
                                    <textarea rows={8} required value={selectedPost.content} onChange={(e) => setSelectedPost({...selectedPost, content: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-4 text-sm text-zinc-900 focus:border-amber-500 outline-none resize-none"></textarea>
                                </div>
                                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
                                    <button type="button" onClick={closeModal} className="px-6 py-2.5 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50">Hủy</button>
                                    <button type="submit" disabled={isLoading} className="bg-amber-500 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-amber-600 shadow-lg shadow-amber-500/20 disabled:opacity-50">
                                        {isLoading ? "Đang lưu..." : "Lưu thay đổi"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* DIALOG XEM (PREVIEW) */}
                    {modalType === "view" && (
                        <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 shadow-2xl">
                            <img src={selectedPost.image || "/placeholder.jpg"} className="w-full h-48 object-cover" />
                            <div className="p-8 overflow-y-auto no-scrollbar">
                                <span className="text-[10px] font-black uppercase bg-red-600 text-white px-2 py-1 rounded mb-4 inline-block">{selectedPost.category}</span>
                                <h2 className="text-2xl font-black text-zinc-900 mb-2 leading-tight uppercase italic">{selectedPost.title}</h2>
                                <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6">
                                    <span>Bởi: {selectedPost.author}</span>
                                    <span>•</span>
                                    <span>/{selectedPost.slug}</span>
                                </div>
                                <div className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line border-t border-zinc-200 pt-6">
                                    {selectedPost.content}
                                </div>
                                <button type="button" onClick={closeModal} className="w-full mt-8 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold rounded-xl transition-colors">Đóng bản xem trước</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
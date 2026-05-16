"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Send, Image as ImageIcon, LayoutTemplate, UploadCloud, X } from "lucide-react";

export default function EditPostPage() {
    const router = useRouter();
    const params = useParams(); // Lấy ID bài viết từ URL
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    const [formData, setFormData] = useState({
        title: "", slug: "", content: "", image: "", category: "Tin tức", status: "draft"
    });

    // Gọi API kéo dữ liệu bài cũ lên Form
    useEffect(() => {
        const fetchPost = async () => {
            const res = await fetch(`/api/posts/${params.id}`);
            if (res.ok) {
                const data = await res.json();
                setFormData({
                    title: data.title, slug: data.slug, content: data.content,
                    image: data.image, category: data.category, status: data.status
                });
            } else {
                setErrorMsg("Không tìm thấy bài viết này.");
            }
            setIsFetching(false);
        };
        fetchPost();
    }, [params.id]);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        const autoSlug = newTitle.toString().toLowerCase()
            .replace(/á|à|ả|ạ|ã|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ/gi, 'a').replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/gi, 'e')
            .replace(/i|í|ì|ỉ|ĩ|ị/gi, 'i').replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/gi, 'o')
            .replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/gi, 'u').replace(/ý|ỳ|ỷ|ỹ|ỵ/gi, 'y').replace(/đ/gi, 'd')
            .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
        setFormData({ ...formData, title: newTitle, slug: autoSlug });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) return setErrorMsg("Ảnh quá lớn! (Tối đa 2MB)");
            const reader = new FileReader();
            reader.onloadend = () => setFormData({ ...formData, image: reader.result as string });
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
        e.preventDefault();
        setIsLoading(true); setErrorMsg("");

        try {
            const res = await fetch(`/api/posts/${params.id}`, {
                method: "PUT", // PUT dùng để cập nhật
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, status: isDraft ? "draft" : "published" }),
            });
            const data = await res.json();
            if (!res.ok) setErrorMsg(data.error);
            else {
                router.push("/admin/posts");
                router.refresh();
            }
        } catch (error) {
            setErrorMsg("Lỗi kết nối máy chủ.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) return <div className="text-center py-20 text-zinc-500 font-bold animate-pulse">Đang tải dữ liệu bài viết...</div>;

    return (
        <form className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/posts" className="p-2.5 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-500 hover:text-amber-500 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 className="text-2xl font-black uppercase tracking-tight text-zinc-900 dark:text-white">
                        Sửa <span className="text-amber-500">Bài viết</span>
                    </h1>
                </div>
                <div className="flex items-center gap-3">
                    <button type="button" onClick={(e) => handleSubmit(e, true)} disabled={isLoading} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50">
                        <Save size={18} /> Cập nhật Nháp
                    </button>
                    <button type="button" onClick={(e) => handleSubmit(e, false)} disabled={isLoading} className="flex items-center gap-2 bg-amber-500 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50">
                        {isLoading ? "Đang lưu..." : <><Send size={18} /> Lưu Thay Đổi</>}
                    </button>
                </div>
            </div>

            {errorMsg && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm font-bold">{errorMsg}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Tiêu đề bài viết <span className="text-red-500">*</span></label>
                            <input type="text" required value={formData.title} onChange={handleTitleChange} className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-lg font-bold text-zinc-900 dark:text-white focus:border-amber-500 outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Đường dẫn (URL) <span className="text-red-500">*</span></label>
                            <div className="flex items-center">
                                <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-800 border-r-0 rounded-l-xl px-4 py-3 text-sm font-medium">itecesports.com/</span>
                                <input type="text" required value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-r-xl px-4 py-3 text-sm font-bold text-zinc-900 dark:text-white focus:border-amber-500 outline-none transition-all" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Nội dung chính <span className="text-red-500">*</span></label>
                            <textarea required rows={15} value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-4 text-sm text-zinc-900 dark:text-zinc-300 focus:border-amber-500 outline-none transition-all resize-none"></textarea>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase text-zinc-900 dark:text-white mb-4 flex items-center gap-2"><LayoutTemplate size={18} className="text-amber-500" /> Phân loại</h3>
                        <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 dark:text-white focus:border-amber-500 outline-none transition-all">
                            <option value="Tin tức">Tin tức</option>
                            <option value="Sự kiện">Sự kiện</option>
                            <option value="Hoạt động">Hoạt động</option>
                        </select>
                    </div>

                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase text-zinc-900 dark:text-white mb-4 flex items-center gap-2"><ImageIcon size={18} className="text-amber-500" /> Ảnh đại diện</h3>
                        <div className="space-y-4">
                            {formData.image ? (
                                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-800 group">
                                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => { setFormData({...formData, image: ""}); if(fileInputRef.current) fileInputRef.current.value=""; }} className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-lg hover:bg-red-600 opacity-0 group-hover:opacity-100"><X size={16} /></button>
                                </div>
                            ) : (
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full aspect-video bg-zinc-50 dark:bg-zinc-950 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl flex flex-col items-center justify-center text-zinc-500 hover:border-amber-500 hover:text-amber-500">
                                    <UploadCloud size={32} className="mb-2" />
                                    <span className="text-xs font-bold uppercase">Tải ảnh lên</span>
                                </button>
                            )}
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Send, Image as ImageIcon, LayoutTemplate, UploadCloud, X } from "lucide-react";

export default function CreatePostPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        slug: "",
        content: "",
        image: "", // Sẽ lưu chuỗi Base64 của ảnh
        category: "Tin tức",
        status: "draft"
    });

    // Hàm tạo URL tự động
    const generateSlug = (text: string) => {
        return text.toString().toLowerCase()
            .replace(/á|à|ả|ạ|ã|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ/gi, 'a')
            .replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/gi, 'e')
            .replace(/i|í|ì|ỉ|ĩ|ị/gi, 'i')
            .replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/gi, 'o')
            .replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/gi, 'u')
            .replace(/ý|ỳ|ỷ|ỹ|ỵ/gi, 'y')
            .replace(/đ/gi, 'd')
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        setFormData({ ...formData, title: newTitle, slug: generateSlug(newTitle) });
    };

    // XỬ LÝ CHỌN VÀ HIỂN THỊ ẢNH TỪ MÁY TÍNH
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Giới hạn file dưới 2MB để không làm nặng Database
            if (file.size > 2 * 1024 * 1024) {
                setErrorMsg("Kích thước ảnh quá lớn! Vui lòng chọn ảnh dưới 2MB.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                // Biến file ảnh thành chuỗi Base64 để lưu vào DB
                setFormData({ ...formData, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    // XÓA ẢNH ĐÃ CHỌN
    const handleRemoveImage = () => {
        setFormData({ ...formData, image: "" });
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // GỌI API ĐỂ LƯU DATA VÀO MONGODB
    const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg("");

        const submitData = { ...formData, status: isDraft ? "draft" : "published" };

        try {
            const res = await fetch("/api/posts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submitData),
            });

            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || "Đã xảy ra lỗi khi lưu bài viết.");
            } else {
                router.push("/admin/posts");
                router.refresh(); // Bắt buộc Next.js cập nhật lại danh sách bài viết mới
            }
        } catch (error) {
            setErrorMsg("Lỗi kết nối đến máy chủ.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/posts" className="p-2.5 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-red-600 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 className="text-2xl font-black uppercase tracking-tight text-zinc-900">
                        Viết <span className="text-red-600">Bài mới</span>
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={(e) => handleSubmit(e, true)}
                        disabled={isLoading}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors disabled:opacity-50"
                    >
                        <Save size={18} /> Lưu Nháp
                    </button>
                    <button
                        type="button"
                        onClick={(e) => handleSubmit(e, false)}
                        disabled={isLoading}
                        className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                    >
                        {isLoading ? "Đang lưu..." : <><Send size={18} /> Xuất Bản</>}
                    </button>
                </div>
            </div>

            {/* Thông báo lỗi */}
            {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-bold">
                    {errorMsg}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Cột Trái (Nội dung) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Tiêu đề bài viết <span className="text-red-500">*</span></label>
                            <input
                                type="text" required
                                placeholder="Nhập tiêu đề thật hấp dẫn..."
                                value={formData.title} onChange={handleTitleChange}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-lg font-bold text-zinc-900 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Đường dẫn (URL) <span className="text-red-500">*</span></label>
                            <div className="flex items-center">
                                <span className="bg-zinc-100 text-zinc-500 border border-zinc-200 border-r-0 rounded-l-xl px-4 py-3 text-sm font-medium">
                                    itecesports.com/
                                </span>
                                <input
                                    type="text" required
                                    value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})}
                                    className="flex-1 bg-zinc-50 border border-zinc-200 rounded-r-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Nội dung chính <span className="text-red-500">*</span></label>
                            <textarea
                                required rows={15}
                                placeholder="Bắt đầu viết nội dung tại đây..."
                                value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-4 text-sm text-zinc-900 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* Cột Phải (Cài đặt) */}
                <div className="space-y-6">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase text-zinc-900 mb-4 flex items-center gap-2">
                            <LayoutTemplate size={18} className="text-red-600" /> Phân loại
                        </h3>
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 mb-2">Chuyên mục</label>
                            <select
                                value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all cursor-pointer"
                            >
                                <option value="Tin tức">Tin tức</option>
                                <option value="Sự kiện">Sự kiện</option>
                                <option value="Hoạt động">Hoạt động</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase text-zinc-900 mb-4 flex items-center gap-2">
                            <ImageIcon size={18} className="text-red-600" /> Ảnh đại diện
                        </h3>

                        <div className="space-y-4">
                            {formData.image ? (
                                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 group">
                                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                    <button
                                        type="button" onClick={handleRemoveImage}
                                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-lg hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button" onClick={() => fileInputRef.current?.click()}
                                    className="w-full aspect-video bg-zinc-50 border-2 border-dashed border-zinc-300 rounded-xl flex flex-col items-center justify-center text-zinc-500 hover:border-red-500 hover:text-red-500 transition-colors"
                                >
                                    <UploadCloud size={32} className="mb-2" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Tải ảnh lên</span>
                                    <span className="text-[10px] mt-1">Hỗ trợ JPG, PNG (Tối đa 2MB)</span>
                                </button>
                            )}

                            {/* Nút input file ẩn */}
                            <input
                                type="file" accept="image/*"
                                ref={fileInputRef} onChange={handleImageUpload}
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
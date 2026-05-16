"use client";

import { useState } from "react";
import {
    AlertTriangle, Send, Flag, Trophy, ServerCrash, Image as ImageIcon, Trash2
} from "lucide-react";
import toast from "react-hot-toast";

export default function ReportPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        type: "content", // content | tournament | system
        title: "",
        description: "",
        proofImage: "" // Lưu chuỗi Base64
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title || !formData.description) {
            toast.error("Vui lòng nhập đầy đủ Tiêu đề và Mô tả!");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch("/api/reports", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast.success("Đã gửi báo cáo thành công! Cảm ơn bạn.");
                // Reset form sau khi gửi
                setFormData({ type: "content", title: "", description: "", proofImage: "" });
            } else {
                const data = await res.json();
                toast.error(data.error || "Gửi báo cáo thất bại.");
            }
        } catch (error) {
            toast.error("Lỗi kết nối đến máy chủ.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pt-6 pb-20 px-4 transition-colors duration-300">
            <div className="max-w-3xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-3">
                        <AlertTriangle className="text-red-600" size={36} />
                        Báo cáo <span className="text-red-600">Sự cố</span>
                    </h1>
                    <p className="text-zinc-500 mt-2 font-medium">
                        Báo cáo vi phạm nội dung, gian lận trong giải đấu hoặc góp ý lỗi website.
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="bg-white/60 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl relative overflow-hidden">
                    {/* Hiệu ứng mờ */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>

                    <div className="space-y-8 relative z-10">
                        {/* 1. Chọn loại báo cáo */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Danh mục báo cáo</label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <TypeButton
                                    active={formData.type === "content"}
                                    onClick={() => setFormData({...formData, type: "content"})}
                                    icon={Flag} label="Vi phạm Nội dung"
                                />
                                <TypeButton
                                    active={formData.type === "tournament"}
                                    onClick={() => setFormData({...formData, type: "tournament"})}
                                    icon={Trophy} label="Vấn đề Giải đấu"
                                />
                                <TypeButton
                                    active={formData.type === "system"}
                                    onClick={() => setFormData({...formData, type: "system"})}
                                    icon={ServerCrash} label="Lỗi Web / Góp ý"
                                />
                            </div>
                        </div>

                        {/* 2. Tiêu đề */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Tiêu đề sự cố <span className="text-red-500">*</span></label>
                            <input
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                                type="text"
                                placeholder={
                                    formData.type === "content" ? "VD: Bài viết chứa ngôn từ đả kích..." :
                                        formData.type === "tournament" ? "VD: Đội A có hành vi gian lận vòng bảng..." :
                                            "VD: Nút đăng ký không hoạt động..."
                                }
                                className="w-full bg-white dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 focus:border-red-600 outline-none transition-all text-sm font-medium"
                            />
                        </div>

                        {/* 3. Chi tiết */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Mô tả chi tiết <span className="text-red-500">*</span></label>
                            <textarea
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                rows={5}
                                placeholder="Cung cấp link bài viết, tên thành viên vi phạm, hoặc mô tả chi tiết lỗi bạn gặp phải..."
                                className="w-full bg-white dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 focus:border-red-600 outline-none transition-all text-sm font-medium resize-none"
                            ></textarea>
                        </div>

                        {/* 4. Upload Ảnh minh chứng */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1 flex justify-between">
                                <span>Minh chứng (Tùy chọn)</span>
                                {formData.proofImage && (
                                    <button type="button" onClick={() => setFormData({...formData, proofImage: ""})} className="text-red-500 hover:text-red-600 flex items-center gap-1">
                                        <Trash2 size={12}/> Xóa ảnh
                                    </button>
                                )}
                            </label>

                            <div className="relative border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl overflow-hidden flex flex-col items-center justify-center text-center hover:border-red-500/50 transition-all cursor-pointer group min-h-[160px] bg-zinc-50/50 dark:bg-zinc-900/50">

                                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                       onChange={(e) => {
                                           const file = e.target.files?.[0];
                                           if (file) {
                                               const reader = new FileReader();
                                               reader.onloadend = () => setFormData({...formData, proofImage: reader.result as string});
                                               reader.readAsDataURL(file);
                                           }
                                       }}
                                />

                                {formData.proofImage ? (
                                    <img src={formData.proofImage} alt="Proof" className="absolute inset-0 w-full h-full object-contain z-10 p-2 bg-zinc-950" />
                                ) : (
                                    <div className="z-0 py-8 pointer-events-none flex flex-col items-center">
                                        <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                            <ImageIcon className="text-zinc-500 group-hover:text-red-500" size={28} />
                                        </div>
                                        <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Nhấn để tải ảnh minh chứng lên</p>
                                        <p className="text-xs text-zinc-500 mt-1">Chỉ hỗ trợ hình ảnh (JPG, PNG)</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Nút Gửi */}
                        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
                            <button disabled={isLoading} type="submit" className="bg-red-600 text-white hover:bg-red-700 px-8 py-3 rounded-xl font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)] active:scale-95 text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100">
                                {isLoading ? "Đang xử lý..." : "Gửi báo cáo"} <Send size={16} />
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

// UI Component con (Bỏ type "any" bằng interface cho chuẩn TypeScript)
interface TypeButtonProps {
    active: boolean;
    onClick: () => void;
    icon: any;
    label: string;
}

function TypeButton({ active, onClick, icon: Icon, label }: TypeButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${
                active
                    ? "bg-red-600/10 border-red-600 text-red-600 shadow-[0_0_15px_rgba(220,38,38,0.15)]"
                    : "bg-white dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-400 dark:hover:border-zinc-600"
            }`}
        >
            <Icon size={24} />
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
        </button>
    );
}
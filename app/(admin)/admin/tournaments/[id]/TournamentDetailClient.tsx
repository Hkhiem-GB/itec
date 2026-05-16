"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft, Settings, Users, CalendarDays, GitMerge,
    Save, UploadCloud, FileText, Trash2, AlertTriangle
} from "lucide-react";
import toast from "react-hot-toast";

export default function TournamentDetailClient({ tournament }: { tournament: any }) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("settings");
    const [isLoading, setIsLoading] = useState(false);

    // Format lại ngày tháng để đưa vào thẻ <input type="date">
    const formatDateForInput = (dateString: string) => {
        if (!dateString) return "";
        return new Date(dateString).toISOString().split('T')[0];
    };



    const [formData, setFormData] = useState({
        name: tournament.name,
        game: tournament.game,
        banner: tournament.banner,
        prizePool: tournament.prizePool,
        startDate: formatDateForInput(tournament.startDate),
        endDate: formatDateForInput(tournament.endDate),
        rules: tournament.rules,
        status: tournament.status
    });

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch(`/api/tournaments/${tournament._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                toast.success("Đã lưu cài đặt giải đấu!");
                router.refresh();
            } else {
                const data = await res.json();
                toast.error(data.error || "Có lỗi xảy ra");
            }
        } finally { setIsLoading(false); }
    };

    // --- CÁC TAB NỘI DUNG ---
    const tabs = [
        { id: "settings", label: "Cài đặt chung", icon: <Settings size={18} /> },
        { id: "teams", label: "Đội tuyển", icon: <Users size={18} /> },
        { id: "schedule", label: "Lịch thi đấu", icon: <CalendarDays size={18} /> },
        { id: "bracket", label: "Nhánh đấu", icon: <GitMerge size={18} /> },
    ];

    const rulesRef = useRef<HTMLTextAreaElement>(null);

    // Logic tự động co giãn chiều cao
    useEffect(() => {
        if (rulesRef.current) {
            // Reset chiều cao về auto để tính toán lại từ đầu
            rulesRef.current.style.height = "auto";
            // Set chiều cao mới bằng chính độ dài nội dung (scrollHeight)
            rulesRef.current.style.height = `${rulesRef.current.scrollHeight}px`;
        }
    }, [formData.rules]); // Chạy lại mỗi khi nội dung rules thay đổi

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* --- HEADER NÚT BACK --- */}
            <div className="flex items-center gap-4 mb-8">
                <button onClick={() => router.push('/admin/tournaments')} className="p-3 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all text-zinc-500 hover:text-zinc-900">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-black uppercase text-zinc-900 line-clamp-1">{tournament.name}</h1>
                    <p className="text-sm font-bold text-red-600 uppercase tracking-widest">{tournament.game}</p>
                </div>
            </div>

            {/* --- THANH TABS NAVIGATION --- */}
            <div className="flex overflow-x-auto no-scrollbar gap-2 bg-white p-2 rounded-2xl border border-zinc-200">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
                            activeTab === tab.id
                                ? "bg-zinc-900 text-white shadow-md"
                                : "text-zinc-500 hover:bg-zinc-50"
                        }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* --- NỘI DUNG TỪNG TAB --- */}
            <div className="bg-white border border-zinc-200 rounded-[2rem] p-6 sm:p-8 shadow-sm min-h-[500px]">

                {/* TAB 1: CÀI ĐẶT CHUNG */}
                {activeTab === "settings" && (
                    <form onSubmit={handleUpdate} className="space-y-8 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-100 pb-6">
                            <h2 className="text-xl font-black uppercase text-zinc-900">Thông tin cơ bản</h2>

                            {/* Trạng thái Giải đấu */}
                            <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-xl px-4 py-2.5 text-sm font-bold outline-none cursor-pointer focus:border-red-600 transition-colors">
                                <option value="upcoming">Sắp diễn ra</option>
                                <option value="ongoing">Đang thi đấu</option>
                                <option value="completed">Đã kết thúc</option>
                            </select>
                        </div>

                        {/* 1. BANNER FULL CHIỀU DÀI */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase text-zinc-500 block tracking-widest">Ảnh Banner (Ảnh bìa giải đấu)</label>
                            {/* aspect-[21/9] ở PC và aspect-video ở Mobile để giữ tỉ lệ đẹp */}
                            <div className="relative group w-full aspect-video md:aspect-[21/9] bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl overflow-hidden hover:border-red-500 transition-colors cursor-pointer">
                                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                       onChange={(e) => {
                                           const file = e.target.files?.[0];
                                           if (file) {
                                               const reader = new FileReader();
                                               reader.onloadend = () => setFormData({...formData, banner: reader.result as string});
                                               reader.readAsDataURL(file);
                                           }
                                       }}
                                />
                                {formData.banner ? (
                                    <>
                                        <img src={formData.banner} className="absolute inset-0 w-full h-full object-cover z-0" />

                                        {/* HIỆU ỨNG OVERLAY KHI HOVER ĐỂ ĐỔI ẢNH */}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 backdrop-blur-[2px] transition-all duration-300 flex flex-col items-center justify-center text-white z-10 pointer-events-none">
                                            <UploadCloud size={36} className="mb-2 scale-90 group-hover:scale-110 transition-transform duration-300" />
                                            <p className="text-sm font-black uppercase tracking-widest drop-shadow-md">Nhấn để đổi ảnh</p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 group-hover:text-red-500 transition-colors pointer-events-none z-0">
                                        <UploadCloud size={40} className="mb-3 opacity-50 group-hover:scale-110 transition-transform" />
                                        <p className="text-xs font-bold uppercase tracking-tighter italic">Nhấn để tải ảnh bìa lên</p>
                                    </div>
                                )}
                            </div>

                            {/* Ô nhập Link & Nút Xóa ảnh */}
                            <div className="flex items-center gap-2">
                                <input type="text" placeholder="Hoặc dán Link ảnh (https://...) vào đây" value={formData.banner} onChange={(e) => setFormData({...formData, banner: e.target.value})}
                                       className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-mono focus:border-red-600 outline-none text-zinc-600" />

                                {/* Chỉ hiện nút Xóa nếu đang có ảnh */}
                                {formData.banner && (
                                    <button
                                        type="button"
                                        onClick={() => setFormData({...formData, banner: ""})}
                                        className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl hover:bg-red-600 hover:text-white transition-colors"
                                        title="Xóa ảnh bìa"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>

                        </div>

                        {/* 2. TÊN GIẢI ĐẤU FULL CHIỀU DÀI */}
                        <div>
                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Tên giải đấu</label>
                            <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all" />
                        </div>

                        {/* 3. TÊN GAME - TỔNG GIẢI THƯỞNG (2 CỘT) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Game thi đấu</label>
                                <input required type="text" value={formData.game} onChange={(e) => setFormData({...formData, game: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Tổng giải thưởng</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 font-black text-lg">₫</span>
                                    <input type="text" value={formData.prizePool}
                                           onChange={(e) => {
                                               const rawValue = e.target.value.replace(/\D/g, "");
                                               if (!rawValue) { setFormData({...formData, prizePool: ""}); return; }
                                               const formattedValue = new Intl.NumberFormat('vi-VN').format(Number(rawValue));
                                               setFormData({...formData, prizePool: formattedValue});
                                           }}
                                           className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl pl-10 pr-12 py-4 text-sm font-black text-amber-600 focus:border-red-600 outline-none transition-all"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-xs">VNĐ</span>
                                </div>
                            </div>
                        </div>

                        {/* 4. NGÀY BẮT ĐẦU - NGÀY KẾT THÚC (2 CỘT) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Ngày khởi tranh (Bắt đầu)</label>
                                <input required type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Ngày bế mạc (Kết thúc)</label>
                                <input required type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none" />
                            </div>
                        </div>

                        {/* 5. THỂ THỨC VÀ LUẬT THI ĐẤU (CAO HƠN) */}
                        <div>
                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest flex items-center gap-2">
                                <FileText size={14}/> Thể thức & Luật thi đấu
                            </label>
                            <textarea
                                ref={rulesRef}
                                value={formData.rules}
                                onChange={(e) => setFormData({...formData, rules: e.target.value})}
                                className="w-full min-h-[150px] bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm text-zinc-900 focus:border-red-600 outline-none resize-none overflow-hidden"
                            ></textarea>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-zinc-100">
                            <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-red-600 text-white px-10 py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 disabled:opacity-50">
                                <Save size={20} /> {isLoading ? "Đang lưu..." : "Lưu cài đặt"}
                            </button>
                        </div>
                    </form>
                )}

                {/* TAB 2, 3, 4 */}
                {activeTab !== "settings" && (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-zinc-500 animate-in fade-in zoom-in-95 duration-300">
                        <AlertTriangle size={48} className="mb-4 opacity-20" />
                        <h3 className="text-xl font-black uppercase tracking-widest text-zinc-400">Đang xây dựng</h3>
                        <p className="text-sm mt-2 font-medium">Chức năng quản lý {tabs.find(t => t.id === activeTab)?.label} sẽ sớm được cập nhật!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
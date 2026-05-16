"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Trophy, Gamepad2, Calendar, DollarSign,
    Search, Plus, RotateCw, LayoutGrid, List,
    ChevronRight, Clock, CheckCircle2, AlertCircle, Save, FileText, UploadCloud, X
} from "lucide-react";
import toast from "react-hot-toast";

export default function TournamentManagerClient({ tournaments }: { tournaments: any[] }) {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // State cho Form giải đấu
    const [formData, setFormData] = useState({
        name: "",
        game: "",
        banner: "",
        prizePool: "",
        startDate: "",
        endDate: "",
        rules: "",
        status: "upcoming"
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch("/api/tournaments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                toast.success("Khởi tạo giải đấu thành công!");
                setIsModalOpen(false);
                router.refresh();
                setFormData({ name: "", game: "", banner: "", prizePool: "", startDate: "", endDate: "", rules: "", status: "upcoming" });
            } else {
                const data = await res.json();
                toast.error(data.error || "Lỗi khi tạo giải đấu");
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Logic lọc giải đấu
    const filteredTournaments = tournaments.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.game.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "all" || t.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.refresh();
        setTimeout(() => {
            setIsRefreshing(false);
            toast.success("Đã cập nhật dữ liệu mới nhất");
        }, 600);
    };

    // Hàm trả về màu sắc và icon cho trạng thái
    const getStatusDetails = (status: string) => {
        switch (status) {
            case "upcoming":
                return { label: "Sắp diễn ra", color: "text-amber-600 bg-amber-50 border-amber-200", icon: <Clock size={12}/> };
            case "ongoing":
                return { label: "Đang diễn ra", color: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: <RotateCw size={12} className="animate-spin-slow"/> };
            case "completed":
                return { label: "Đã kết thúc", color: "text-zinc-500 bg-zinc-100 border-zinc-200", icon: <CheckCircle2 size={12}/> };
            default:
                return { label: "Không xác định", color: "text-zinc-500 bg-zinc-100 border-zinc-200", icon: <AlertCircle size={12}/> };
        }
    };

    return (
        <div className="space-y-8">
            {/* --- HEADER --- */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 flex items-center gap-3">
                        <Trophy className="text-red-600" size={32} />
                        Hệ thống <span className="text-red-600">Giải đấu</span>
                    </h1>
                    <p className="text-zinc-500 font-medium mt-1 italic">Quản lý các sự kiện và giải đấu Esports của ITEC.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={handleRefresh} disabled={isRefreshing} className="p-3 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all shadow-sm">
                        <RotateCw size={20} className={`${isRefreshing ? "animate-spin" : ""} text-zinc-500`} />
                    </button>
                    <button onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">
                        <Plus size={20} /> Tạo giải đấu
                    </button>
                </div>

                {/* --- MODAL TẠO GIẢI ĐẤU --- */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
                        <div className="bg-white border border-zinc-200 rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">

                            {/* Header Modal */}
                            <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-red-600 rounded-lg text-white">
                                        <Trophy size={20} />
                                    </div>
                                    <h2 className="text-xl font-black uppercase tracking-tight text-zinc-900">Thiết lập <span className="text-red-600">Giải đấu mới</span></h2>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 text-zinc-400 hover:text-red-600 transition-colors"><X size={24}/></button>
                            </div>

                            {/* Form Body */}
                            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Cột trái: Thông tin cơ bản */}
                                    <div className="space-y-6">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Tên giải đấu</label>
                                            <input required type="text" placeholder="VD: ITEC Summer Championship 2024" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all" />
                                        </div>

                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Game thi đấu</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="Nhập tên game..."
                                                value={formData.game}
                                                onChange={(e) => setFormData({...formData, game: e.target.value})}
                                                className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Tổng giải thưởng</label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 font-black text-lg">₫</span>

                                                <input
                                                    type="text"
                                                    placeholder="5.000.000"
                                                    value={formData.prizePool}
                                                    onChange={(e) => {
                                                        const rawValue = e.target.value.replace(/\D/g, "");
                                                        if (!rawValue) {
                                                            setFormData({...formData, prizePool: ""});
                                                            return;
                                                        }
                                                        const formattedValue = new Intl.NumberFormat('vi-VN').format(Number(rawValue));
                                                        setFormData({...formData, prizePool: formattedValue});
                                                    }}
                                                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl pl-10 pr-12 py-4 text-sm font-black text-amber-600 focus:border-red-600 outline-none transition-all"
                                                />

                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-xs">VNĐ</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải: Thời gian & Banner */}
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Ngày bắt đầu</label>
                                                <input required type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Ngày kết thúc</label>
                                                <input required type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none" />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Ảnh Banner (URL)</label>
                                            <div className="relative group aspect-video bg-zinc-50 border-2 border-dashed border-zinc-300 rounded-2xl overflow-hidden hover:border-red-500 transition-colors cursor-pointer">

                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    title="Nhấn để chọn ảnh"
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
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
                                                    <img src={formData.banner} className="w-full h-full object-cover relative z-0" />
                                                ) : (
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 group-hover:text-red-500 transition-colors pointer-events-none z-0">
                                                        <UploadCloud size={32} className="mb-2 opacity-50 group-hover:scale-110 transition-transform" />
                                                        <p className="text-[10px] font-bold uppercase tracking-tighter italic">Nhấn để tải ảnh từ máy</p>
                                                    </div>
                                                )}
                                            </div>

                                            <input
                                                type="text"
                                                placeholder="Hoặc dán Link ảnh (https://...) vào đây"
                                                value={formData.banner}
                                                onChange={(e) => setFormData({...formData, banner: e.target.value})}
                                                className="w-full mt-3 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2 text-[10px] font-mono focus:border-red-600 outline-none text-zinc-500 transition-all placeholder:font-sans"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Full Width: Luật thi đấu */}
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest flex items-center gap-2">
                                        <FileText size={14} /> Thể thức & Luật thi đấu
                                    </label>
                                    <textarea rows={6} placeholder="Nhập luật thi đấu, số vòng, thể thức Bo3/Bo5..." value={formData.rules} onChange={(e) => setFormData({...formData, rules: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-sm text-zinc-900 focus:border-red-600 outline-none resize-none transition-all"></textarea>
                                </div>

                                {/* Nút thao tác */}
                                <div className="flex justify-end gap-4 pt-6 border-t border-zinc-200 mt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-3 rounded-2xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-all">Hủy bỏ</button>
                                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-red-600 text-white px-10 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 disabled:opacity-50">
                                        <Save size={20} />
                                        {isLoading ? "Đang khởi tạo..." : "Xác nhận tạo giải"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* --- THANH CÔNG CỤ (LỌC & TÌM KIẾM) --- */}
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                        type="text"
                        placeholder="Tìm tên giải hoặc tên game..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-12 pr-4 py-3 text-sm font-bold text-zinc-900 outline-none focus:border-red-600 transition-all"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full sm:w-48 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 outline-none cursor-pointer focus:border-red-600"
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="upcoming">Sắp diễn ra</option>
                    <option value="ongoing">Đang diễn ra</option>
                    <option value="completed">Đã kết thúc</option>
                </select>
            </div>

            {/* --- DANH SÁCH GIẢI ĐẤU (GRID CARDS) --- */}
            {filteredTournaments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTournaments.map((tournament) => {
                        const status = getStatusDetails(tournament.status);
                        return (
                            <div key={tournament._id} className="group relative bg-white border border-zinc-200 rounded-3xl overflow-hidden hover:border-red-600 transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-red-600/10 hover:-translate-y-1">
                                {/* Banner ảnh */}
                                <div className="relative aspect-[16/9] overflow-hidden bg-zinc-100">
                                    <img
                                        src={tournament.banner || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070"}
                                        alt={tournament.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase border backdrop-blur-md ${status.color}`}>
                                            {status.icon} {status.label}
                                        </span>
                                    </div>
                                </div>

                                {/* Nội dung Card */}
                                <div className="p-6 space-y-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-red-600 font-black text-[10px] uppercase tracking-widest">
                                            <Gamepad2 size={14} /> {tournament.game}
                                        </div>
                                        <h3 className="text-xl font-black text-zinc-900 leading-tight uppercase group-hover:text-red-600 transition-colors line-clamp-1 italic">
                                            {tournament.name}
                                        </h3>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-zinc-100">
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Tổng giải thưởng</p>
                                            <p className="text-sm font-black text-amber-600 flex items-center gap-1">
                                                <DollarSign size={14} /> {tournament.prizePool}
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Ngày khởi tranh</p>
                                            <p className="text-sm font-black text-zinc-900 flex items-center gap-1">
                                                <Calendar size={14} /> {new Date(tournament.startDate).toLocaleDateString('vi-VN')}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => router.push(`/admin/tournaments/${tournament._id}`)}
                                        className="w-full py-3 bg-zinc-50 border border-zinc-200 hover:bg-red-600 hover:text-white hover:border-red-600 text-zinc-900 font-bold rounded-xl transition-all flex items-center justify-center gap-2 group/btn"
                                    >
                                        Chi tiết giải đấu
                                        <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-24 bg-zinc-50 rounded-3xl border border-dashed border-zinc-300 text-center">
                    <div className="p-6 bg-white rounded-full mb-4 shadow-sm">
                        <Trophy size={48} className="text-zinc-300" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-400 uppercase tracking-widest italic">Chưa có giải đấu nào</h3>
                    <p className="text-zinc-500 mt-2">Hãy nhấn &#34;Tạo giải đấu&#34; để khởi động sự kiện đầu tiên.</p>
                </div>
            )}
        </div>
    );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    AlertCircle, CheckCircle2, XCircle, Clock,
    Flag, Trophy, ServerCrash, Eye, Trash2, Filter, User, Calendar, RotateCw
} from "lucide-react";
import toast from "react-hot-toast";

// 1. ĐỊNH NGHĨA INTERFACE ĐỂ LOẠI BỎ LỖI 'ANY'
export interface IReport {
    _id: string;
    title: string;
    description: string;
    type: "content" | "tournament" | "system" | string;
    status: "pending" | "resolved" | "dismissed" | string;
    proofImage?: string;
    createdAt: string | Date;
    reporterId?: {
        name: string;
        [key: string]: any;
    };
}

export default function ReportManagerClient({ reports }: { reports: IReport[] }) {
    const router = useRouter();
    const [filterStatus, setFilterStatus] = useState("all");

    // Áp dụng Interface vào State
    const [selectedReport, setSelectedReport] = useState<IReport | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Logic lọc báo cáo
    const filteredReports = reports.filter(r => filterStatus === "all" || r.status === filterStatus);

    // --- HÀM REFRESH ---
    const handleRefresh = () => {
        setIsRefreshing(true);
        router.refresh();
        setTimeout(() => {
            setIsRefreshing(false);
            toast.success("Đã cập nhật dữ liệu báo cáo mới nhất");
        }, 600);
    };

    const updateStatus = async (id: string, newStatus: string) => {
        setIsUpdating(true);
        try {
            const res = await fetch(`/api/reports/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                toast.success(`Đã chuyển trạng thái sang: ${newStatus === 'resolved' ? 'Đã giải quyết' : 'Bỏ qua'}`);
                setSelectedReport(null);
                router.refresh();
            }
        } finally { setIsUpdating(false); }
    };

    const getTypeDetails = (type: string) => {
        switch (type) {
            case "content": return { label: "Nội dung", icon: <Flag size={14}/>, color: "text-orange-600 bg-orange-50 border-orange-200" };
            case "tournament": return { label: "Giải đấu", icon: <Trophy size={14}/>, color: "text-red-600 bg-red-50 border-red-200" };
            case "system": return { label: "Hệ thống", icon: <ServerCrash size={14}/>, color: "text-blue-600 bg-blue-50 border-blue-200" };
            default: return { label: "Khác", icon: <AlertCircle size={14}/>, color: "text-zinc-600 bg-zinc-50 border-zinc-200" };
        }
    };

    return (
        <div className="space-y-8">
            {/* Header & Thống kê nhanh */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 flex items-center gap-3">
                        <AlertCircle className="text-red-600" size={32} />
                        Trung tâm <span className="text-red-600">Báo cáo</span>
                    </h1>
                    <p className="text-zinc-500 font-medium mt-1">Xử lý các khiếu nại và sự cố từ thành viên CLB.</p>
                </div>

                {/* --- KHU VỰC NÚT TƯƠNG TÁC --- */}
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="p-3.5 bg-white border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-all shadow-sm group"
                        title="Làm mới danh sách"
                    >
                        <RotateCw size={18} className={`text-zinc-500 group-hover:text-red-600 transition-colors ${isRefreshing ? "animate-spin text-red-600" : ""}`} />
                    </button>

                    <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-zinc-200 shadow-sm overflow-x-auto no-scrollbar">
                        {["all", "pending", "resolved", "dismissed"].map((s) => (
                            <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterStatus === s ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-zinc-500 hover:bg-zinc-50"}`}>
                                {s === "all" ? "Tất cả" : s === "pending" ? "Chờ duyệt" : s === "resolved" ? "Đã xong" : "Bỏ qua"}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Danh sách báo cáo */}
            <div className="grid grid-cols-1 gap-4">
                {filteredReports.length > 0 ? filteredReports.map((report) => {
                    const type = getTypeDetails(report.type);
                    return (
                        <div key={report._id} className={`group relative bg-white border border-zinc-200 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:border-red-600/50 hover:shadow-md ${report.status === 'pending' ? 'border-l-4 border-l-red-600' : ''}`}>
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-2xl border ${type.color}`}> {type.icon} </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-black text-zinc-900 uppercase tracking-tight italic group-hover:text-red-600 transition-colors">{report.title}</h3>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase border ${report.status === 'pending' ? 'text-amber-600 border-amber-200 bg-amber-50' : report.status === 'resolved' ? 'text-emerald-600 border-emerald-200 bg-emerald-50' : 'text-zinc-500 border-zinc-200 bg-zinc-50'}`}>
                                            {report.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">
                                        <span className="flex items-center gap-1"><User size={12}/> {report.reporterId?.name || "Ẩn danh"}</span>
                                        <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(report.createdAt).toLocaleDateString('vi-VN')}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-2 md:mt-0">
                                <button onClick={() => setSelectedReport(report)} className="flex items-center gap-2 px-4 py-2.5 bg-zinc-50 border border-zinc-200 text-zinc-600 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white hover:border-red-600 transition-all w-full md:w-auto justify-center">
                                    <Eye size={16}/> Xem chi tiết
                                </button>
                            </div>
                        </div>
                    );
                }) : (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-400 bg-zinc-50 rounded-3xl border border-dashed border-zinc-200">
                        <AlertCircle size={40} className="mb-3 opacity-50"/>
                        <p className="font-bold uppercase tracking-widest text-sm italic">Không có báo cáo nào</p>
                    </div>
                )}
            </div>

            {/* Modal xem chi tiết & Xử lý */}
            {selectedReport && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white border border-zinc-200 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8 space-y-6">
                            <div className="flex justify-between items-start">
                                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase border ${getTypeDetails(selectedReport.type).color}`}>
                                    {getTypeDetails(selectedReport.type).label}
                                </div>
                                <button onClick={() => setSelectedReport(null)}
                                        className="text-zinc-400 hover:text-red-600 transition-colors">
                                    <XCircle size={28}/>
                                </button>
                            </div>

                            <h2 className="text-2xl font-black uppercase text-zinc-900 italic tracking-tighter">{selectedReport.title}</h2>

                            <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200 text-zinc-700 text-sm leading-relaxed italic">
                                &#34;{selectedReport.description}&#34;
                            </div>

                            {selectedReport.proofImage && (
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Minh chứng kèm theo:</p>
                                    <div className="rounded-2xl overflow-hidden border border-zinc-200 aspect-video bg-zinc-50 relative group">
                                        <img src={selectedReport.proofImage} className="w-full h-full object-contain" alt="Proof" />
                                    </div>
                                </div>
                            )}

                            {/* Chỉ hiển thị nút xử lý nếu báo cáo đang pending */}
                            {selectedReport.status === "pending" ? (
                                <div className="flex gap-3 pt-4 border-t border-red-400">
                                    <button disabled={isUpdating} onClick={() => updateStatus(selectedReport._id, "resolved")} className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50">
                                        <CheckCircle2 size={20}/> Giải quyết
                                    </button>
                                    <button disabled={isUpdating} onClick={() => updateStatus(selectedReport._id, "dismissed")} className="flex-1 flex items-center justify-center gap-2 bg-zinc-100 border border-zinc-200 text-zinc-600 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-zinc-200 transition-all disabled:opacity-50">
                                        <XCircle size={20}/> Bỏ qua
                                    </button>
                                </div>
                            ) : (
                                <div className="pt-0 border-t border-red-400 flex justify-end">

                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
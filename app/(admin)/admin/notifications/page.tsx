"use client";

import { useState, useEffect } from "react";
import { Send, Mail, Users, User, Search, CheckCircle2, X, Loader2, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

interface SearchResult {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
    role: string;
}

export default function NotificationManagerClient() {
    const [sendMode, setSendMode] = useState<"all" | "individual">("all");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [isSending, setIsSending] = useState(false);

    // 1. STATE ĐỂ QUẢN LÝ HIỂN THỊ MODAL XÁC NHẬN
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    // STATE TÌM KIẾM
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedUser, setSelectedUser] = useState<{ email: string; name: string } | null>(null);

    // KỸ THUẬT DEBOUNCE TÌM KIẾM
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchQuery.trim().length >= 2) {
                setIsSearching(true);
                try {
                    const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSearchResults(data);
                    }
                } catch (error) {
                    console.error("Lỗi tìm kiếm:", error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSelectUser = (user: SearchResult) => {
        setSelectedUser({ email: user.email, name: user.username });
        setSearchQuery("");
        setSearchResults([]);
    };

    // 2. BƯỚC 1: XỬ LÝ KHI CLICK NÚT GỬI Ở FORM (CHỈ HIỆN MODAL)
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!subject.trim() || !message.trim()) {
            return toast.error("Vui lòng nhập đầy đủ tiêu đề và nội dung!");
        }

        if (sendMode === "individual" && !selectedUser) {
            return toast.error("Vui lòng chọn người nhận!");
        }

        if (sendMode === "all") {
            // Hiển thị giao diện Modal thay vì dùng confirm() mặc định
            setShowConfirmModal(true);
        } else {
            // Gửi cá nhân thì không cần hỏi lại, gửi luôn
            executeSend();
        }
    };

    // 3. BƯỚC 2: HÀM GỌI API THỰC TẾ
    const executeSend = async () => {
        setIsSending(true);
        setShowConfirmModal(false); // Đóng modal nếu đang mở

        try {
            const res = await fetch("/api/notifications/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mode: sendMode,
                    recipientEmail: selectedUser?.email,
                    subject,
                    message
                }),
            });
            const data = await res.json();

            if (res.ok) {
                toast.success(data.message || "Đã gửi thông báo thành công!");
                setSubject("");
                setMessage("");
                setSelectedUser(null);
            } else {
                toast.error(data.error || "Có lỗi xảy ra khi gửi!");
            }
        } catch (error) {
            toast.error("Lỗi kết nối đến hệ thống máy chủ!");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto relative">
            {/* --- HEADER --- */}
            <div className="flex flex-col gap-1 w-full border-b border-zinc-200 pb-6">
                <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 flex items-center gap-3">
                    <Send className="text-red-600" size={32} />
                    Trung tâm <span className="text-red-600">Thông báo</span>
                </h1>
                <p className="text-zinc-500 font-medium mt-1">Gửi thông báo đến thành viên CLB qua hệ thống Email.</p>
            </div>

            {/* --- CHỌN CHẾ ĐỘ GỬI --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                    type="button"
                    onClick={() => setSendMode("all")}
                    className={`flex items-start gap-4 p-6 rounded-[2rem] border-2 transition-all text-left ${
                        sendMode === "all"
                            ? "border-red-600 bg-red-50/50 shadow-lg shadow-red-600/10"
                            : "border-zinc-200 bg-white hover:border-red-300"
                    }`}
                >
                    <div className={`p-3 rounded-2xl shrink-0 transition-colors ${sendMode === "all" ? "bg-red-600 text-white" : "bg-zinc-100 text-zinc-500"}`}>
                        <Users size={24} />
                    </div>
                    <div>
                        <h3 className={`text-base font-black uppercase tracking-tight ${sendMode === "all" ? "text-red-600" : "text-zinc-900"}`}>Gửi toàn bộ Member</h3>
                        <p className="text-xs text-zinc-500 font-medium mt-1 leading-relaxed">
                            Thông báo sẽ được gửi <b>BCC ẩn danh</b> đến tất cả tài khoản có role là Member.
                        </p>
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => setSendMode("individual")}
                    className={`flex items-start gap-4 p-6 rounded-[2rem] border-2 transition-all text-left ${
                        sendMode === "individual"
                            ? "border-blue-600 bg-blue-50/50 shadow-lg shadow-blue-600/10"
                            : "border-zinc-200 bg-white hover:border-blue-300"
                    }`}
                >
                    <div className={`p-3 rounded-2xl shrink-0 transition-colors ${sendMode === "individual" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-500"}`}>
                        <User size={24} />
                    </div>
                    <div>
                        <h3 className={`text-base font-black uppercase tracking-tight ${sendMode === "individual" ? "text-blue-600" : "text-zinc-900"}`}>Gửi đích danh</h3>
                        <p className="text-xs text-zinc-500 font-medium mt-1 leading-relaxed">
                            Tìm kiếm và chỉ gửi email đến một thành viên cụ thể trong hệ thống.
                        </p>
                    </div>
                </button>
            </div>

            {/* --- FORM SOẠN THẢO --- */}
            <div className="bg-white border border-zinc-200 rounded-[2.5rem] shadow-sm overflow-visible">
                <div className="p-6 md:p-8 bg-zinc-50/50 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Mail size={20} className="text-red-600" />
                        <h2 className="text-lg font-black uppercase text-zinc-900 tracking-tight">Soạn thảo nội dung</h2>
                    </div>

                    {sendMode === "individual" && (
                        <div className="w-full md:w-1/2 relative">
                            {selectedUser ? (
                                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 shadow-sm">
                                    <div className="flex items-center gap-2 text-blue-700">
                                        <CheckCircle2 size={18} />
                                        <div className="flex flex-col">
                                            <span className="text-sm font-black tracking-tight">{selectedUser.name}</span>
                                            <span className="text-[10px] font-bold opacity-80">{selectedUser.email}</span>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => setSelectedUser(null)} className="p-1.5 hover:bg-blue-200 rounded-lg text-blue-500 hover:text-blue-800 transition-colors">
                                        <X size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative">
                                    {isSearching ? (
                                        <Loader2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600 animate-spin" />
                                    ) : (
                                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                    )}
                                    <input
                                        type="text"
                                        placeholder="Nhập tên hoặc email..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-white border border-zinc-200 rounded-xl pl-10 pr-4 py-3 text-sm font-bold text-zinc-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm"
                                    />

                                    {searchResults.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                                            {searchResults.map((user) => (
                                                <button
                                                    key={user._id}
                                                    type="button"
                                                    onClick={() => handleSelectUser(user)}
                                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 border-b border-zinc-100 last:border-0 transition-colors text-left"
                                                >
                                                    <div className="w-10 h-10 rounded-full bg-zinc-100 overflow-hidden shrink-0 border border-zinc-200">
                                                        {user.avatar ? (
                                                            <img src={user.avatar} alt="avt" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <User className="w-full h-full p-2 text-zinc-400" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-black text-zinc-900 truncate">{user.username}</p>
                                                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest truncate">{user.email}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {searchQuery.length >= 2 && searchResults.length === 0 && !isSearching && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 p-4 text-center">
                                            <p className="text-xs font-bold text-zinc-500 uppercase">Không tìm thấy thành viên</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* SỬ DỤNG handleFormSubmit CHO FORM */}
                <form onSubmit={handleFormSubmit} className="p-6 md:p-8 space-y-6">
                    <div className="space-y-3 group">
                        <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-[0.2em]">Tiêu đề</label>
                        <input
                            type="text"
                            required
                            placeholder="VD: [ITEC Esports] Cảnh báo vi phạm nội quy..."
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-[1.5rem] px-6 py-5 text-sm font-bold text-zinc-900 focus:border-red-600 focus:bg-white outline-none transition-all"
                        />
                    </div>

                    <div className="space-y-3 group">
                        <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-[0.2em] flex items-center gap-2">
                            Nội dung chi tiết
                        </label>
                        <textarea
                            required
                            rows={12}
                            placeholder="Kính gửi các thành viên CLB..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-[1.5rem] px-6 py-5 text-sm text-zinc-900 focus:border-red-600 focus:bg-white outline-none transition-all resize-y min-h-[200px]"
                        />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-zinc-100">
                        <button
                            type="submit"
                            disabled={isSending || (sendMode === "individual" && !selectedUser)}
                            className="flex items-center gap-3 bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 disabled:opacity-50 active:scale-95"
                        >
                            <Send size={18}/> {isSending ? "Đang xử lý..." : sendMode === "all" ? "Gửi tất cả Member" : "Gửi thư cá nhân"}
                        </button>
                    </div>
                </form>
            </div>

            {/* 4. MODAL XÁC NHẬN GỬI HÀNG LOẠT */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white border border-zinc-200 rounded-[2.5rem] w-full max-w-md p-8 text-center shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-zinc-900 mb-2">
                            Xác nhận gửi hàng loạt
                        </h3>
                        <p className="text-sm text-zinc-500 font-medium leading-relaxed mb-8">
                            Hệ thống sẽ gửi email này đến <b className="text-zinc-900">TẤT CẢ</b> thành viên trong CLB. Hành động này không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục?
                        </p>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowConfirmModal(false)}
                                disabled={isSending}
                                className="flex-1 px-6 py-3.5 bg-zinc-100 text-zinc-600 font-bold rounded-2xl hover:bg-zinc-200 transition-colors"
                            >
                                Hủy bỏ
                            </button>
                            <button
                                type="button"
                                onClick={executeSend}
                                disabled={isSending}
                                className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                            >
                                {isSending ? <Loader2 className="animate-spin" size={16}/> : <Send size={16}/>} XÁC NHẬN
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
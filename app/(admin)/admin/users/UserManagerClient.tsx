"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Eye,
    Edit,
    Trash2,
    X,
    AlertTriangle,
    Shield,
    Users,
    RotateCw,
    ChevronLeft,
    ChevronRight,
    UserPlus, Save
} from "lucide-react";
import toast from "react-hot-toast";

export default function UserManagerClient({ users, currentUserRole }: { users: any[], currentUserRole: string }) {
    const router = useRouter();
    const isAdmin = currentUserRole === "admin"; // Kiểm tra quyền Admin

    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [modalType, setModalType] = useState<"view" | "edit" | "delete" | "add" | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // --- LOGIC PHÂN TRANG ---
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 50;
    const totalPages = Math.ceil(users.length / itemsPerPage);

    // Cắt mảng data để lấy đúng 50 người cho trang hiện tại
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentUsers = users.slice(startIndex, startIndex + itemsPerPage);

    const [newUser, setNewUser] = useState({
        username: "", email: "", role: "guest", position: "Khách"
    });

    // --- LOGIC GIAO DIỆN ---
    const handleRefresh = () => {
        setIsRefreshing(true);
        router.refresh();
        setTimeout(() => setIsRefreshing(false), 600);
    };

    const closeModal = () => {
        setModalType(null);
        setSelectedUser(null);
        setErrorMsg("");
        setNewUser({ username: "", email: "", role: "guest", position: "Thành viên" });
    };

    // HÀM XỬ LÝ THÊM MỚI
    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg("");
        try {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newUser),
            });
            const data = await res.json();
            if (res.ok) {
                router.refresh();
                closeModal();
            } else {
                setErrorMsg(data.error);
            }
        } catch (error) {
            setErrorMsg("Lỗi kết nối server.");
        } finally {
            setIsLoading(false);
        }
    };

    // Hàm tô màu chữ theo Chức vụ
    const getPositionColor = (position: string) => {
        if (position === "Chủ nhiệm" || position === "Phó chủ nhiệm") return "text-amber-500 font-bold";
        if (position === "Ủy viên") return "text-emerald-500 font-bold";
        if (position === "Cựu chủ nhiệm") return "text-purple-600 font-bold italic";
        if (position === "Khách") return "text-zinc-400 font-medium";
        return "text-blue-600 font-medium"; // Thành viên
    };

    // --- GỌI API ---
    const confirmDelete = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/users/${selectedUser._id}`, { method: "DELETE" });
            if (res.ok) {
                toast.success("Đã xóa thành viên khỏi hệ thống!");
                router.refresh();
                closeModal();
            }
        } finally { setIsLoading(false); }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch(`/api/users/${selectedUser._id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(selectedUser),
            });
            if (res.ok) {
                toast.success("Cập nhật thành công!");
                router.refresh();
                closeModal();
            } else {
                const data = await res.json();
                toast.error(data.error || "Cập nhật thất bại!");
            }
        } catch (error) {
            toast.error("Lỗi kết nối đến máy chủ.");
        } finally { setIsLoading(false); }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tight text-zinc-900">
                        Quản lý <span className="text-red-600">Thành viên</span>
                    </h1>
                    <p className="text-zinc-500 font-medium mt-1 flex items-center gap-2">
                        <Users size={16}/> Tổng số: <span className="text-zinc-900 font-bold">{users.length}</span> thành viên
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={handleRefresh} disabled={isRefreshing} className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-5 py-2.5 rounded-xl font-bold hover:bg-zinc-50 transition-all shadow-sm disabled:opacity-50">
                        <RotateCw size={18} className={`${isRefreshing ? "animate-spin" : ""}`} /> Làm mới
                    </button>

                    {/* NÚT THÊM THÀNH VIÊN (CHỈ ADMIN THẤY) */}
                    {isAdmin && (
                        <button
                            onClick={() => setModalType("add")}
                            className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                        >
                            <UserPlus size={18} /> Thêm thành viên
                        </button>
                    )}
                </div>
            </div>

            {/* Bảng Danh Sách */}
            <div className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-widest text-zinc-500">
                            <th className="px-6 py-4 font-black">STT</th>
                            <th className="px-6 py-4 font-black">Họ và Tên</th>
                            {/* NẾU LÀ ADMIN THÌ MỚI HIỆN CỘT EMAIL */}
                            {isAdmin && <th className="px-6 py-4 font-black">Email</th>}
                            <th className="px-6 py-4 font-black">Role</th>
                            <th className="px-6 py-4 font-black">Chức vụ</th>
                            <th className="px-6 py-4 font-black text-right">Thao tác</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200">
                        {currentUsers.map((user, index) => (
                            <tr key={user._id.toString()} className="hover:bg-zinc-50 transition-colors group">
                                <td className="px-6 py-4 text-sm font-bold text-zinc-500">{startIndex + index + 1}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={user.avatar || "/placeholder.jpg"} className="w-8 h-8 rounded-full object-cover bg-zinc-200" />
                                        <span className="font-bold text-sm text-zinc-900">{user.username}</span>
                                    </div>
                                </td>

                                {/* CỘT EMAIL ẨN/HIỆN THEO QUYỀN */}
                                {isAdmin && <td className="px-6 py-4 text-sm text-zinc-500">{user.email}</td>}

                                <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-lg border ${
                                            user.role === 'admin' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                                        }`}>
                                            {user.role}
                                        </span>
                                </td>
                                <td className={`px-6 py-4 text-sm ${getPositionColor(user.position || 'Thành viên')}`}>
                                    {user.position || 'Thành viên'}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-all">
                                        <button onClick={() => { setSelectedUser(user); setModalType("view"); }} className="p-2 text-zinc-500 hover:text-blue-600 transition-colors" title="Xem chi tiết">
                                            <Eye size={16} />
                                        </button>

                                        {/* CHỈ ADMIN MỚI ĐƯỢC THẤY NÚT SỬA VÀ XÓA */}
                                        {isAdmin && (
                                            <>
                                                <button onClick={() => { setSelectedUser({...user}); setModalType("edit"); }} className="p-2 text-zinc-500 hover:text-amber-500 transition-colors" title="Chỉnh sửa">
                                                    <Edit size={16} />
                                                </button>
                                                <button onClick={() => { setSelectedUser(user); setModalType("delete"); }} className="p-2 text-zinc-500 hover:text-red-600 transition-colors" title="Xóa">
                                                    <Trash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* THANH PHÂN TRANG */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-zinc-200 flex items-center justify-between text-sm">
                        <span className="text-zinc-500 font-medium">Trang {currentPage} / {totalPages}</span>
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-xl border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-30 transition-all"><ChevronLeft size={16}/></button>
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-xl border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-30 transition-all"><ChevronRight size={16}/></button>
                        </div>
                    </div>
                )}
            </div>

            {/* --- MODALS --- */}
            {modalType && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">

                    {/* MODAL THÊM THÀNH VIÊN MỚI */}
                    {modalType === "add" && (
                        <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95">
                            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
                                <h2 className="text-xl font-black uppercase text-zinc-900 flex items-center gap-2"><UserPlus size={20} className="text-red-600"/> Thành viên mới</h2>
                                <button onClick={closeModal} className="text-zinc-400 hover:text-red-600"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleAddUser} className="p-6 space-y-4">
                                {errorMsg && <p className="text-xs text-red-600 font-bold bg-red-50 p-3 rounded-lg border border-red-200">{errorMsg}</p>}

                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Họ và tên <span className="text-red-600">*</span></label>
                                    <input type="text" required placeholder="Nguyễn Văn A" value={newUser.username} onChange={(e) => setNewUser({...newUser, username: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all" />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Địa chỉ Email <span className="text-red-600">*</span></label>
                                    <input type="email" required placeholder="vi-du@email.com" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none transition-all" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Role</label>
                                        <select
                                            value={newUser.role}
                                            onChange={(e) => {
                                                const newRole = e.target.value;
                                                setNewUser({
                                                    ...newUser,
                                                    role: newRole,
                                                    position: newRole === 'guest' ? 'Khách' : (newUser.position === 'Khách' ? 'Thành viên' : newUser.position)
                                                });
                                            }}
                                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none cursor-pointer"
                                        >
                                            <option value="guest">Guest</option>
                                            <option value="member">Member</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block tracking-widest">Chức vụ</label>
                                        <select
                                            value={newUser.position}
                                            onChange={(e) => setNewUser({...newUser, position: e.target.value})}
                                            disabled={newUser.role === 'guest'}
                                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-red-600 outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {/* HIỂN THỊ CÓ ĐIỀU KIỆN */}
                                            {newUser.role !== 'guest' ? (
                                                <>
                                                    <option value="Chủ nhiệm">Chủ nhiệm</option>
                                                    <option value="Phó chủ nhiệm">Phó chủ nhiệm</option>
                                                    <option value="Ủy viên">Ủy viên</option>
                                                    <option value="Thành viên">Thành viên</option>
                                                </>
                                            ) : (
                                                <option value="Khách">Khách</option>
                                            )}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-6 border-t border-zinc-200 mt-4">
                                    <button type="button" onClick={closeModal} className="px-6 py-2.5 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50">Hủy</button>
                                    <button type="submit" disabled={isLoading} className="bg-red-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
                                        <Save size={18} /> {isLoading ? "Đang lưu..." : "Lưu thành viên"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* DIALOG XÓA */}
                    {modalType === "delete" && isAdmin && (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-8 max-w-md w-full shadow-2xl">
                            <div className="flex flex-col items-center text-center">
                                <div className="p-4 bg-red-50 rounded-full text-red-600 mb-4"><AlertTriangle size={32} /></div>
                                <h3 className="text-xl font-black uppercase text-zinc-900">Xóa Thành Viên?</h3>
                                <p className="text-zinc-600 mt-2 text-sm">Bạn có chắc muốn xóa <span className="text-red-600 font-bold">{selectedUser?.username}</span> khỏi hệ thống?</p>
                                <div className="grid grid-cols-2 gap-3 w-full mt-8">
                                    <button onClick={closeModal} className="py-3 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50">Hủy</button>
                                    <button onClick={confirmDelete} disabled={isLoading} className="py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700">{isLoading ? "Đang xóa..." : "Xóa vĩnh viễn"}</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* DIALOG SỬA QUYỀN */}
                    {modalType === "edit" && isAdmin && (
                        <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
                            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
                                <h2 className="text-xl font-black uppercase text-zinc-900 flex items-center gap-2"><Shield size={20} className="text-amber-500"/> Sửa Quyền Hạn</h2>
                                <button type="button" onClick={closeModal} className="text-zinc-400 hover:text-red-600"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleUpdate} className="p-6 space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Tài khoản</label>
                                    <input type="text" disabled value={selectedUser.username} className="w-full bg-zinc-100 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-500 cursor-not-allowed" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Role hệ thống</label>
                                        <select
                                            value={selectedUser.role}
                                            onChange={(e) => {
                                                const newRole = e.target.value;
                                                setSelectedUser({
                                                    ...selectedUser,
                                                    role: newRole,
                                                    position: newRole === 'guest' ? 'Khách' : (selectedUser.position === 'Khách' ? 'Thành viên' : selectedUser.position)
                                                });
                                            }}
                                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-amber-500 outline-none cursor-pointer"
                                        >
                                            <option value="guest">Guest</option>
                                            <option value="member">Member</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Chức vụ CLB</label>
                                        <select
                                            value={selectedUser.position || (selectedUser.role === 'guest' ? 'Khách' : 'Thành viên')}
                                            onChange={(e) => setSelectedUser({...selectedUser, position: e.target.value})}
                                            disabled={selectedUser.role === 'guest'}
                                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm font-bold text-zinc-900 focus:border-amber-500 outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {/* HIỂN THỊ CÓ ĐIỀU KIỆN */}
                                            {selectedUser.role !== 'guest' ? (
                                                <>
                                                    <option value="Chủ nhiệm">Chủ nhiệm</option>
                                                    <option value="Phó chủ nhiệm">Phó chủ nhiệm</option>
                                                    <option value="Ủy viên">Ủy viên</option>
                                                    <option value="Thành viên">Thành viên</option>
                                                    <option value="Cựu chủ nhiệm">Cựu chủ nhiệm</option>
                                                </>
                                            ) : (
                                                <option value="Khách">Khách</option>
                                            )}
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
                                    <button type="button" onClick={closeModal} className="px-6 py-2.5 rounded-xl font-bold border border-zinc-200 text-zinc-600 hover:bg-zinc-50">Hủy</button>
                                    <button type="submit" disabled={isLoading} className="bg-amber-500 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-amber-600 disabled:opacity-50">{isLoading ? "Lưu..." : "Lưu thay đổi"}</button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* DIALOG XEM THÔNG TIN (AI CŨNG XEM ĐƯỢC) */}
                    {modalType === "view" && (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center relative">
                            <button onClick={closeModal} className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-600"><X size={20}/></button>
                            <img src={selectedUser.avatar || "/placeholder.jpg"} className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-zinc-100" />
                            <h2 className="text-xl font-black text-zinc-900">{selectedUser.username}</h2>
                            <p className={`mt-1 text-sm ${getPositionColor(selectedUser.position || 'Thành viên')}`}>{selectedUser.position || 'Thành viên'}</p>

                            {isAdmin && <p className="text-xs text-zinc-600 mt-2 bg-zinc-50 p-2 rounded-lg">{selectedUser.email}</p>}

                            <div className="mt-6 grid grid-cols-2 gap-2 text-left">
                                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                                    <p className="text-[10px] text-zinc-500 font-black uppercase">Role</p>
                                    <p className="text-sm font-bold text-zinc-900">{selectedUser.role}</p>
                                </div>
                                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                                    <p className="text-[10px] text-zinc-500 font-black uppercase">Trạng thái</p>
                                    <p className="text-sm font-bold text-emerald-600">{selectedUser.status || "Active"}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
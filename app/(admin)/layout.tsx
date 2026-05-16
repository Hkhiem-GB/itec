"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
    LayoutDashboard, Users, FileText, Settings,
    LogOut, Menu, X, ShieldAlert, Trophy, Flag, Send, Loader2
} from "lucide-react";
import {Toaster} from "react-hot-toast";

// 1. DATA QUẢN LÝ MENU ADMIN
const adminMenuItems = [
    { name: "Tổng quan (Dashboard)", href: "/admin", icon: LayoutDashboard },
    { name: "Quản lý Bài viết", href: "/admin/posts", icon: FileText },
    { name: "Quản lý Thành Viên", href: "/admin/users", icon: Users },
    { name: "Hệ thống Giải đấu", href: "/admin/tournaments", icon: Trophy },
    { name: "Xử lý Báo cáo", href: "/admin/reports", icon: Flag },
    { name: "Cài đặt Hệ thống", href: "/admin/settings", icon: Settings },
    { name: "Gửi thông báo", href: "/admin/notifications", icon: Send },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    // 2. LOGIC STATE
    const pathname = usePathname(); // Lấy đường dẫn hiện tại để bôi đỏ menu
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Đóng/mở menu trên điện thoại
    const isSettingsPage = pathname.startsWith("/admin/settings");

    // STATE CHO MODAL ĐĂNG XUẤT
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // 3. LOGIC ĐĂNG XUẤT
    const executeLogout = async () => {
        setIsLoggingOut(true);
        // Quá trình đăng xuất NextAuth sẽ tự động xóa session và chuyển hướng
        await signOut({ callbackUrl: "/login" });
    };

    return (
        <div className="min-h-screen bg-zinc-50 flex transition-colors duration-300">

            {/* OVERLAY CHO MOBILE (Làm mờ nền khi mở menu trên điện thoại) */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}

            {/* BÊN TRÁI: SIDEBAR MENU */}
            <aside className={`
            fixed lg:sticky top-0 left-0 h-screen w-72 bg-white border-r border-zinc-200 z-50 transition-transform duration-300 flex flex-col
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}>
                {/* Logo & Header Sidebar */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/20 overflow-hidden p-1">
                            <img
                                src="/LOGO.png" /* Đổi tên file này thành tên logo của bạn */
                                alt="ITEC Logo"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div>
                            <h2 className="font-black text-lg uppercase tracking-wider text-zinc-900 leading-tight italic">ITEC Admin</h2>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Hệ thống quản trị</p>
                        </div>
                    </div>
                    {/* Nút đóng menu trên Mobile */}
                    <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-zinc-500 hover:text-red-500">
                        <X size={24} />
                    </button>
                </div>

                {/* Danh sách Menu */}
                <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2 custom-scrollbar">
                    {adminMenuItems.map((item) => {
                        const Icon = item.icon;
                        // Logic kiểm tra Active Menu:
                        // Nếu đang ở đúng /admin thì check exact match, nếu ở các trang con như /admin/posts thì check startsWith
                        const isActive = item.href === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileMenuOpen(false)} // Bấm xong tự đóng menu trên mobile
                                className={`
                                flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold transition-all group
                                ${isActive
                                    ? "bg-red-600/10 text-red-600 shadow-[0_0_15px_rgba(220,38,38,0.2)]"
                                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                                }
                            `}
                            >
                                <Icon size={18} className={isActive ? "animate-pulse" : ""} />
                                <span className="text-sm">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer Sidebar (User Info & Logout) */}
                <div className="p-4 border-t border-zinc-200">
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:bg-red-50 hover:text-red-600 font-bold transition-colors"
                    >
                        <LogOut size={18} />
                        <span className="text-sm">Đăng xuất</span>
                    </button>
                </div>
            </aside>

            {/* BÊN PHẢI: KHU VỰC NỘI DUNG CHÍNH (CHILDREN) */}
            <main className="flex-1 flex flex-col min-h-screen w-full lg:w-[calc(100%-18rem)]">

                {/* Topbar (Chỉ dùng cho Mobile để hiện nút Menu) */}
                <header className="lg:hidden h-16 bg-white border-b border-zinc-200 flex items-center px-4 sticky top-0 z-30">
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="p-2 bg-zinc-100 rounded-lg text-zinc-600"
                    >
                        <Menu size={24} />
                    </button>
                    <span className="ml-4 font-black italic uppercase text-lg text-zinc-900">Admin Panel</span>
                </header>

                {/* Nội dung các trang con sẽ được Render vào đây */}
                {/* Nếu là trang Settings thì bỏ padding (chuỗi rỗng ""), ngược lại thì giữ nguyên "p-4 lg:p-8" */}
                <div className={`flex-1 overflow-x-hidden ${isSettingsPage ? "" : "p-4 lg:p-10"}`}>
                    {children}
                </div>
            </main>

            {/* --- MODAL XÁC NHẬN ĐĂNG XUẤT --- */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white border border-zinc-200 rounded-[2.5rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <LogOut size={32} className="ml-1" />
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-zinc-900 mb-2">
                            Xác nhận đăng xuất
                        </h3>
                        <p className="text-sm text-zinc-500 font-medium leading-relaxed mb-8">
                            Bạn có chắc chắn muốn kết thúc phiên làm việc và đăng xuất khỏi hệ thống Quản trị không?
                        </p>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowLogoutModal(false)}
                                disabled={isLoggingOut}
                                className="flex-1 px-6 py-3.5 bg-zinc-100 text-zinc-600 font-bold rounded-2xl hover:bg-zinc-200 transition-colors"
                            >
                                Hủy bỏ
                            </button>
                            <button
                                type="button"
                                onClick={executeLogout}
                                disabled={isLoggingOut}
                                className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                            >
                                {isLoggingOut ? <Loader2 className="animate-spin" size={16}/> : <LogOut size={16}/>} THOÁT
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* LOA THÔNG BÁO CHUNG */}
            <Toaster
                position="top-right" // Vị trí góc trên bên phải
                toastOptions={{
                    style: {
                        background: '#ffffff', // Nền trắng
                        color: '#18181b',      // Chữ đen (zinc-900)
                        fontWeight: 'bold',
                        borderRadius: '12px',
                        border: '1px solid #e4e4e7', // Thêm viền nhạt để thông báo nổi bật trên nền trắng
                    },
                    success: {
                        iconTheme: { primary: '#10b981', secondary: '#fff' }, // Màu xanh lá cho Success
                    },
                    error: {
                        iconTheme: { primary: '#ef4444', secondary: '#fff' }, // Màu đỏ cho Error
                    },
                }}
            />
        </div>
    );
}
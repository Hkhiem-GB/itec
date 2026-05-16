// components/layout/Header.tsx
"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

export default function Header() {
    // Lấy dữ liệu session từ NextAuth
    const { data: session, status } = useSession();
    const isLoading = status === "loading";

    return (
        <header className="sticky top-0 z-50 bg-gradient-to-r from-red-950/90 via-black/90 to-red-950/90 backdrop-blur-md border-b border-red-900/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="flex items-center gap-2 text-4xl font-black tracking-tighter text-red-500 hover:opacity-80 transition-opacity">
                            <Image
                                src="/LOGO.png"     // Tên file ảnh nằm trong thư mục public
                                alt="Logo ITEC"     // Chữ hiển thị khi ảnh bị lỗi (bắt buộc)
                                width={50}          // Chiều rộng (pixel)
                                height={50}         // Chiều cao (pixel)
                                className="object-contain rounded-full" // Thêm class Tailwind nếu muốn bo tròn hoặc căn chỉnh ảnh
                            />
                        </Link>
                    </div>

                    {/* Navigation & Dropdowns */}
                    <nav className="hidden md:flex space-x-8">
                        {/* Hoạt động */}
                        <div className="relative group py-5">
                            <button className="text-zinc-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer">
                                Hoạt động
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </button>
                            <div className="absolute left-0 mt-0 w-48 bg-zinc-900 border border-zinc-800 rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <Link href="/activities/training" className="block px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white">Lịch Tập Luyện</Link>
                                <Link href="/activities/internal" className="block px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white">Giải Đấu Nội Bộ</Link>
                            </div>
                        </div>

                        {/* Sự kiện */}
                        <div className="relative group py-5">
                            <button className="text-zinc-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer">
                                Sự kiện
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </button>
                            <div className="absolute left-0 mt-0 w-48 bg-zinc-900 border border-zinc-800 rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <Link href="/events/upcoming" className="block px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white">Sắp Diễn Ra</Link>
                                <Link href="/events/past" className="block px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white">Đã Kết Thúc</Link>
                            </div>
                        </div>

                        <Link href="/about" prefetch={false} className="py-5 text-zinc-300 hover:text-white font-medium">Giới thiệu</Link>
                    </nav>

                    {/* Auth Section */}
                    <div className="flex items-center gap-4">
                        {/* Search (Ẩn trên mobile cực nhỏ) */}
                        <div className="relative hidden lg:block">
                            <input
                                type="text"
                                placeholder="Tìm kiếm..."
                                className="bg-zinc-900 border border-zinc-800 text-white text-sm rounded-full pl-4 pr-10 py-1.5 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                            />
                            <svg className="w-4 h-4 text-zinc-500 absolute right-3 top-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>

                        {isLoading ? (
                            <div className="w-20 h-8 bg-zinc-800 animate-pulse rounded-full"></div>
                        ) : session ? (
                            /* HIỂN THỊ KHI ĐÃ ĐĂNG NHẬP */
                            <div className="relative group py-5">
                                <button className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-4 py-1.5 rounded-full transition-colors cursor-pointer">
                                    <div className="w-6 h-6 rounded-full overflow-hidden border border-zinc-700 bg-zinc-800 shrink-0 shadow-sm">
                                        <img
                                            src={session.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user?.name || "ITEC"}`}
                                            alt="User Avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <span className="text-sm font-medium text-white max-w-[100px] truncate">
                                        {session.user?.name}
                                    </span>
                                    <svg className="w-3 h-3 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </button>

                                {/* Dropdown Account */}
                                <div className="absolute right-0 mt-0 w-56 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-zinc-800">
                                        <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Tài khoản</p>
                                        <p className="text-sm text-white truncate font-medium">{session.user?.email}</p>
                                    </div>
                                    <div className="py-1">
                                        <Link href="/profile" className="flex items-center px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">Thông tin cá nhân</Link>
                                        <Link href="/settings" className="flex items-center px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">Cài đặt</Link>
                                        <Link href="/support" className="flex items-center px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">Hỗ trợ</Link>
                                        <Link href="/report" className="flex items-center px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">Báo cáo lỗi</Link>
                                    </div>
                                    <div className="py-1 border-t border-zinc-800">
                                        <button
                                            onClick={() => signOut()}
                                            className="w-full text-left flex items-center px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors font-semibold"
                                        >
                                            Đăng xuất
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* HIỂN THỊ KHI CHƯA ĐĂNG NHẬP */
                            <div className="flex items-center gap-3">
                                <Link href="/register" className="bg-red-600 hover:bg-red-700 text-white px-5 py-1.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-indigo-600/20">
                                    Đăng ký
                                </Link>
                                <Link href="/login" className="bg-red-600 hover:bg-red-700 text-white px-5 py-1.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-indigo-600/20">
                                    Đăng nhập
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
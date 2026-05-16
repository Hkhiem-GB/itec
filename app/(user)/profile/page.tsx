"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User, Lock, Shield, Settings,
    Camera, LogOut, ChevronRight,
    Trophy, Swords, Zap, Loader2, Save
} from "lucide-react";
import toast from "react-hot-toast"; // Đã thêm toast

// 1. ĐỊNH NGHĨA INTERFACES ĐỂ DIỆT LỖI ANY
interface UserStats {
    win: number;
    matches: number;
    rank: string;
}

interface UserData {
    username: string;
    email: string;
    bio: string;
    role: string;
    avatar: string;
    stats: UserStats;
}

interface GeneralSectionProps {
    data: UserData;
    setData: React.Dispatch<React.SetStateAction<UserData>>;
    onSave: (e: React.FormEvent) => Promise<void>;
    isSaving: boolean;
}

interface StatBoxProps {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    color?: string;
}

interface NavBtnProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
}

export default function ProfilePage() {
    const { data: session, status, update } = useSession();
    const [tab, setTab] = useState<string>("general");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 2. CẬP NHẬT TRẠNG THÁI KHỞI TẠO (FIX TS2339)
    const [userData, setUserData] = useState<UserData>({
        username: "",
        email: "",
        bio: "",
        role: "",
        avatar: "",
        stats: { win: 0, matches: 0, rank: "N/A" },
    });

    const handleAvatarClick = () => {
        // Kích hoạt click vào input ẩn
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 1. Kiểm tra kích thước (Giới hạn 2MB để tránh nặng DB)
        if (file.size > 2 * 1024 * 1024) {
            toast.error("Ảnh quá nặng! Vui lòng chọn ảnh dưới 2MB."); // Đổi thành toast
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = async () => {
            const base64String = reader.result as string;

            // 2. Hiển thị tạm thời (Optimistic UI)
            setUserData((prev) => ({ ...prev, avatar: base64String }));
            setIsUploading(true);

            // 3. TỰ ĐỘNG GỌI API LƯU LUÔN
            try {
                const res = await fetch("/api/user/profile", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username: userData.username,
                        bio: userData.bio,
                        avatar: base64String
                    }),
                });

                const data = await res.json();

                if (res.ok) {
                    await update({ image: data.avatarUrl });
                    toast.success("Đã cập nhật ảnh đại diện!");
                } else {
                    toast.error(data.message || "Không thể lưu ảnh vào hệ thống.");
                }
            } catch (error) {
                console.error("Lỗi upload:", error);
                toast.error("Lỗi kết nối máy chủ!");
            } finally {
                setIsUploading(false);
            }
        };
    };

    useEffect(() => {
        const fetchProfile = async () => {
            if (status === "authenticated") {
                try {
                    const res = await fetch("/api/user/profile");
                    const data = await res.json();
                    if (res.ok) {
                        setUserData({
                            username: data.username || session?.user?.name || "",
                            email: data.email || session?.user?.email || "",
                            bio: data.bio || "",
                            role: data.role || "MEMBER",
                            avatar: data.avatar || "", // Nhận dữ liệu avatar từ API
                            stats: data.stats || { win: 0, matches: 0, rank: "C" }
                        });
                    }
                } catch (error) {
                    console.error("Lỗi lấy thông tin profile:", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchProfile();
    }, [status, session]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: userData.username,
                    bio: userData.bio
                    // Backend giữ nguyên ảnh cũ nếu không gửi avatar lên
                }),
            });
            if (res.ok) {
                await update({ name: userData.username });
                toast.success("Đã cập nhật hồ sơ thành công!"); // Đổi thành toast
            } else {
                const data = await res.json();
                toast.error(data.message || "Cập nhật thất bại!"); // Báo lỗi từ server
            }
        } catch (error) {
            toast.error("Lỗi kết nối máy chủ!"); // Đổi thành toast
        } finally {
            setIsSaving(false);
        }
    };

    if (status === "loading" || isLoading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <Loader2 className="text-red-600 animate-spin" size={40} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-red-600/30">
            {/* BANNER */}
            <div className="h-64 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-red-600/20 to-[#050505] z-0" />
                <div className="absolute inset-0 bg-[url('/img-page.jpg')] bg-cover bg-center opacity-40 mix-blend-overlay" />
                <div className="absolute inset-0 backdrop-blur-[2px]" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-55 relative z-10 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* CỘT TRÁI */}
                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative group mb-6">
                                    {/* Input file ẩn hoàn toàn */}
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        accept="image/*"
                                        className="hidden"
                                    />

                                    <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-red-600/50 shadow-[0_0_30px_rgba(220,38,38,0.3)]">
                                        <img
                                            src={userData.avatar || session?.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`}
                                            alt="Avatar"
                                            className={`w-full h-full object-cover transition-opacity duration-300 ${isUploading ? 'opacity-50' : 'opacity-100'}`}
                                        />
                                        {/* Hiệu ứng xoay khi đang lưu ảnh */}
                                        {isUploading && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <Loader2 className="text-white animate-spin" size={24} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Nút bấm để kích hoạt chọn file */}
                                    <button
                                        onClick={handleAvatarClick}
                                        type="button"
                                        className="absolute -bottom-2 -right-2 p-2.5 bg-red-600 rounded-xl hover:bg-red-700 transition-all border-4 border-zinc-900 active:scale-90"
                                    >
                                        <Camera size={18} />
                                    </button>
                                </div>
                                <h1 className="text-3xl font-black uppercase tracking-tighter">{userData.username}</h1>
                                <p className="text-red-500 font-bold text-sm tracking-widest mt-1 uppercase">{userData.role}</p>

                                <div className="grid grid-cols-3 w-full gap-2 mt-8">
                                    <StatBox icon={<Trophy size={14} />} label="Win" value={userData.stats.win} />
                                    <StatBox icon={<Swords size={14} />} label="Matches" value={userData.stats.matches} />
                                    <StatBox icon={<Zap size={14} />} label="Rank" value={userData.stats.rank} color="text-red-500" />
                                </div>
                            </div>

                        </div>
                    </aside>

                    {/* CỘT PHẢI */}
                    <main className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={tab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-8 lg:p-10 backdrop-blur-xl min-h-[600px]"
                            >
                                {tab === "general" && (
                                    <GeneralSection
                                        data={userData}
                                        setData={setUserData}
                                        onSave={handleUpdateProfile}
                                        isSaving={isSaving}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </div>
    );
}

// --- COMPONENTS CON VỚI ĐỊNH NGHĨA TYPE CHUẨN ---

function StatBox({ icon, label, value, color = "text-white" }: StatBoxProps) {
    return (
        <div className="bg-zinc-950/50 border border-zinc-800 p-3 rounded-2xl flex flex-col items-center">
            <div className="text-zinc-500 mb-1">{icon}</div>
            <span className={`text-lg font-black ${color}`}>{value}</span>
            <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-wider">{label}</span>
        </div>
    );
}

function NavBtn({ active, onClick, icon, label }: NavBtnProps) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                active ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            }`}
        >
            <div className="flex items-center gap-4">{icon} {label}</div>
            {active && <ChevronRight size={16} />}
        </button>
    );
}

function GeneralSection({ data, setData, onSave, isSaving }: GeneralSectionProps) {
    return (
        <form onSubmit={onSave} className="space-y-8">
            <header>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter">Hồ sơ <span className="text-red-600">Đấu thủ</span></h2>
                <p className="text-zinc-500 text-sm">Thông tin thực tế từ hệ thống ITEC Esports.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] ml-1">Tên Ingame</label>
                    <input
                        type="text"
                        value={data.username}
                        onChange={(e) => setData({...data, username: e.target.value})}
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl px-5 py-4 focus:border-red-600 outline-none transition-all font-bold text-sm"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] ml-1">Email Liên hệ</label>
                    <input
                        type="text"
                        value={data.email}
                        disabled
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl px-5 py-4 font-bold text-sm opacity-40 cursor-not-allowed"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-3 block">Tiểu sử (Bio)</label>
                    <textarea
                        value={data.bio}
                        onChange={(e) => setData({...data, bio: e.target.value})}
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-4 focus:border-red-600 outline-none transition-all h-32"
                        placeholder="Nói gì đó về kỹ năng của bạn..."
                    />
                </div>
            </div>
            <button
                type="submit"
                disabled={isSaving}
                className="bg-white text-black font-black px-10 py-4 rounded-2xl hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest text-xs flex items-center gap-2 disabled:opacity-50"
            >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16}/>}
                Lưu thay đổi
            </button>
        </form>
    );
}
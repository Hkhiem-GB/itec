"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    // Khai báo kiểu dữ liệu rõ ràng cho State để tránh lỗi "any" ngầm định
    const [formData, setFormData] = useState({ username: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Xử lý đăng ký
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                // Thay alert bằng thông báo tinh tế hơn hoặc chuyển hướng luôn
                router.push("/login");
            } else {
                setError(data.message || "Đăng ký thất bại!");
            }
        } catch (err) {
            setError("Đã xảy ra lỗi, vui lòng thử lại sau.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">

            {/* 1. LỚP ẢNH NỀN VÀ OVERLAY (Fixed để phủ toàn trang) */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: "url('/img-page.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                {/* Lớp phủ đen mờ đặc trưng */}
                <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"></div>
            </div>

            {/* 2. CARD ĐĂNG KÝ (Hiệu ứng kính mờ) */}
            <div className="relative z-10 w-full max-w-md bg-zinc-900/70 backdrop-blur-xl border border-zinc-800 rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
                        Đăng <span className="text-red-600">Ký</span>
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm font-medium">Đăng ký bằng mail trường nhé!</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl mb-6 text-center animate-pulse">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 ml-1">
                            Họ và tên
                        </label>
                        <input
                            type="text"
                            required
                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300 placeholder:text-zinc-700"
                            placeholder="Nhập họ và tên..."
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 ml-1">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300 placeholder:text-zinc-700"
                            placeholder="dtc...@icut.edu.vn"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="relative group">
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2 ml-1">
                            Mật khẩu
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"} // Chuyển đổi type linh hoạt
                                required
                                className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 pr-12 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300 placeholder:text-zinc-700"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />

                            {/* Nút Show/Hide Mật khẩu */}
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-zinc-500 hover:text-red-500 transition-colors duration-200"
                                title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            >
                                {showPassword ? (
                                    <EyeOff size={18} strokeWidth={2.5} className="drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]" />
                                ) : (
                                    <Eye size={18} strokeWidth={2.5} />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 uppercase tracking-wider"
                    >
                        {isLoading ? "Đang tạo tài khoản..." : "Đăng ký ngay"}
                    </button>
                </form>

                {/* 3. PHẦN CHUYỂN HƯỚNG SANG ĐĂNG NHẬP */}
                <p className="text-center text-zinc-500 text-sm mt-8 font-medium">
                    Đã có tài khoản?{" "}
                    <Link href="/login" className="text-red-500 hover:text-red-400 font-bold transition-colors underline underline-offset-4 decoration-red-500/30">
                        Hãy đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
}
// app/(user)/login/page.tsx
"use client";

import { useState, FormEvent } from "react";
import {getSession, signIn} from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react"; // Đảm bảo đã chạy npm install lucide-react

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false); // State quản lý ẩn/hiện
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await signIn("credentials", {
                redirect: false,
                email: formData.email,
                password: formData.password,
            });

            if (res?.error) {
                setError("Email hoặc mật khẩu không chính xác!");
            } else {
                // 2. LẤY SESSION VỪA ĐĂNG NHẬP XONG
                const session = await getSession();

                // 3. KIỂM TRA ROLE ĐỂ ĐÁ ĐÚNG SÂN
                if (session?.user?.role === "admin") {
                    router.push("/admin");   // Admin thì vào Dashboard quản trị
                } else {
                    router.push("/");        // User thì về trang chủ
                }

                router.refresh();
            }
        } catch (err) {
            setError("Đã xảy ra lỗi, vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = (provider: "google" | "facebook") => {
        signIn(provider);
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">

            {/* ẢNH NỀN VÀ OVERLAY */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: "url('/img-page.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"></div>
            </div>

            {/* CARD ĐĂNG NHẬP */}
            <div className="relative z-10 w-full max-w-md bg-zinc-900/70 backdrop-blur-xl border border-zinc-800 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
                        Đăng <span className="text-red-600">Nhập</span>
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm font-medium">Nhập thông tin để đăng nhập nhé!</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl mb-6 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 ml-1">Email</label>
                        <input
                            type="email"
                            required
                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300"
                            placeholder="dtc...@ictu.edu.vn"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="relative group">
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 ml-1">Mật khẩu</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 pr-12 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />

                            {/* Nút Toggle Show/Hide hiện đại */}
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-zinc-500 hover:text-red-500 transition-all duration-200"
                            >
                                {showPassword ? (
                                    <EyeOff size={18} strokeWidth={2.5} className="drop-shadow-[0_0_8px_rgba(220,38,38,0.5)] animate-pulse" />
                                ) : (
                                    <Eye size={18} strokeWidth={2.5} />
                                )}
                            </button>
                        </div>

                        <div className="flex justify-end mt-2">
                            <Link
                                href="/forgot-password"
                                className="text-[11px] font-bold text-zinc-500 hover:text-red-500 transition-colors uppercase tracking-wider"
                            >
                                Quên mật khẩu?
                            </Link>
                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] active:scale-[0.98] disabled:opacity-50 mt-4 uppercase tracking-wider"
                    >
                        {isLoading ? "Đang xác thực..." : "Đăng nhập"}
                    </button>
                </form>

                {/* Phân cách Social */}
                <div className="mt-8 flex items-center justify-between text-[10px] font-bold text-zinc-600 tracking-[0.2em] uppercase">
                    <div className="h-px bg-zinc-800 flex-1"></div>
                    <span className="px-4">Hoặc</span>
                    <div className="h-px bg-zinc-800 flex-1"></div>
                </div>

                {/* Google/FB Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-4">
                    <button
                        onClick={() => handleSocialLogin("google")}
                        type="button"
                        className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-zinc-800 text-white font-bold py-2.5 px-4 rounded-xl transition-all duration-300"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        </svg>
                        Google
                    </button>

                    <button
                        onClick={() => handleSocialLogin("facebook")}
                        type="button"
                        className="flex items-center justify-center gap-2 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 border border-[#1877F2]/30 text-white font-bold py-2.5 px-4 rounded-xl transition-all duration-300"
                    >
                        <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook
                    </button>
                </div>

                <p className="text-center text-zinc-500 text-sm mt-8 font-medium">
                    Chưa có tài khoản?{" "}
                    <Link href="/register" className="text-red-500 hover:text-red-400 font-bold transition-colors underline underline-offset-4 decoration-red-500/30">
                        Gia nhập ngay
                    </Link>
                </p>
            </div>
        </div>
    );
}
// app/(user)/forgot-password/page.tsx
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { KeyRound, ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            // Sau này bạn sẽ viết API tại /api/forgot-password
            const res = await fetch("/api/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (res.ok) {
                setIsSent(true);
            } else {
                const data = await res.json();
                setError(data.message || "Không tìm thấy email này!");
            }
        } catch (err) {
            setError("Lỗi hệ thống, vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
            {/* 1. NỀN ẢNH ĐỒNG BỘ */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: "url('/img-page.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-sm"></div>
            </div>

            {/* 2. CARD QUÊN MẬT KHẨU */}
            <div className="relative z-10 w-full max-w-md bg-zinc-900/70 backdrop-blur-xl border border-zinc-800 rounded-2xl p-8 shadow-2xl">

                {!isSent ? (
                    <>
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600/10 rounded-full mb-4 border border-red-600/20 shadow-[0_0_20px_rgba(220,38,38,0.1)]">
                                <KeyRound className="text-red-600" size={32} />
                            </div>
                            <h1 className="text-2xl font-black text-white uppercase tracking-tighter">
                                Khôi Phục <span className="text-red-600">Mật Khẩu</span>
                            </h1>
                            <p className="text-zinc-400 mt-2 text-sm">Nhập email để nhận mã xác thực reset</p>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl mb-6 text-center">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 ml-1">Email Đăng Ký</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 pl-12 text-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all duration-300"
                                        placeholder="email@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)] active:scale-[0.98] disabled:opacity-50 uppercase tracking-wider"
                            >
                                {isLoading ? "Đang gửi yêu cầu..." : "Gửi link khôi phục"}
                            </button>
                        </form>
                    </>
                ) : (
                    // Trạng thái đã gửi thành công
                    <div className="text-center py-8 animate-in fade-in zoom-in duration-500">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4 border border-green-500/20">
                            <Mail className="text-green-500" size={32} />
                        </div>
                        <h2 className="text-2xl font-black text-white uppercase mb-2">Check Mail Đi Khiêm!</h2>
                        <p className="text-zinc-400 text-sm leading-relaxed px-4">
                            Hệ thống đã gửi hướng dẫn khôi phục mật khẩu vào email của bạn. Hãy kiểm tra cả hòm thư rác nhé.
                        </p>
                    </div>
                )}

                {/* Nút Quay Lại Login */}
                <div className="mt-8 text-center">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm font-bold transition-colors group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        Quay lại Đăng nhập
                    </Link>
                </div>
            </div>
        </div>
    );
}
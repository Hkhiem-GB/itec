// app/(user)/layout.tsx
import { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Toaster } from "react-hot-toast";
import ProgressBarProvider from "@/components/ProgressBarProvider";

export default function UserLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col bg-white text-black font-sans">
            {/* Bọc ProgressBarProvider ôm lấy toàn bộ nội dung trang */}
            <ProgressBarProvider>
                <Header />

                {/* Nơi chứa nội dung các trang (Trang chủ, Tin tức...) */}
                <main className="flex-grow">
                    {children}
                </main>

                {/* LOA THÔNG BÁO CHUNG */}
                <Toaster
                    position="top-right" // Vị trí góc trên bên phải
                    toastOptions={{
                        style: {
                            background: '#3f3f46', // Màu nền Darkmode (Zinc 700)
                            color: '#fff',         // Màu chữ
                            fontWeight: 'bold',
                            borderRadius: '12px',
                        },
                        success: {
                            iconTheme: { primary: '#10b981', secondary: '#fff' }, // Màu xanh lá cho Success
                        },
                        error: {
                            iconTheme: { primary: '#ef4444', secondary: '#fff' }, // Màu đỏ cho Error
                        },
                    }}
                />

                <Footer />
            </ProgressBarProvider>
        </div>
    );
}
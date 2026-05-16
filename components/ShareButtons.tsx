// components/ShareButtons.tsx
"use client";

import { useState, useEffect } from "react";
import { Link as LinkIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function ShareButtons() {
    const [currentUrl, setCurrentUrl] = useState("");

    useEffect(() => {
        // Chỉ chạy trên Client (Trình duyệt)
        setCurrentUrl(window.location.href);
    }, []);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(currentUrl);
        toast.success("Đã sao chép đường dẫn bài viết!");
    };

    const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
    const xShareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent("Đọc ngay bài viết này trên ITEC Esports:")}`;

    // Tránh render link lỗi khi currentUrl chưa có
    if (!currentUrl) return null;

    return (
        <div className="mt-16 pt-8 gap-5 border-t border-zinc-800 flex items-center">
            <span className="text-zinc-500 text-sm italic font-medium">Chia sẻ bài viết:</span>
            <div className="flex items-center gap-2">
                {/* --- NÚT FACEBOOK --- */}
                <a
                    href={fbShareUrl} target="_blank" rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-[#1877F2] border border-[#1877F2] flex items-center justify-center text-white transition-all"
                >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                </a>

                {/* --- NÚT X --- */}
                <a
                    href={xShareUrl} target="_blank" rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white hover:bg-black hover:border-zinc-700 transition-all"
                >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                </a>

                {/* --- NÚT COPY --- */}
                <button
                    onClick={handleCopyLink}
                    className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-600 transition-all"
                >
                    <LinkIcon size={16} />
                </button>
            </div>
        </div>
    );
}
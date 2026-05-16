"use client";
export default function Loading() {
    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-zinc-950">
            <div className="relative flex items-center justify-center">

                {/* Spinner chuyên nghiệp: Đầu đậm, đuôi mờ dần */}
                <div
                    className="w-20 h-20 rounded-full animate-spin flex items-center justify-center"
                    style={{
                        background: 'conic-gradient(from 0deg, #dc2626 0%, rgba(220, 38, 38, 0.1) 75%, transparent 100%)',
                        maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 5px), black 100%)',
                        WebkitMaskImage: 'radial-gradient(farthest-side, transparent calc(100% - 5px), black 100%)'
                    }}
                ></div>

                {/* Chữ ITEC nhấp nháy ở giữa */}
                <div className="absolute text-red-600 font-black text-xs tracking-widest animate-pulse">
                    ITEC
                </div>
            </div>

            {/* Thông báo tải dữ liệu */}
            <div className="mt-8 flex flex-col items-center gap-3">
                <p className="text-zinc-500 text-xs font-bold tracking-[0.3em] uppercase animate-pulse">
                    System Initializing
                </p>

                {/* Thanh Progress Bar chạy ngang (Dùng Tailwind animation thay cho styled-jsx) */}
                <div className="w-40 h-[1px] bg-zinc-900 rounded-full overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-600 to-transparent w-full animate-[shimmer_1.5s_infinite]"></div>
                </div>
            </div>

            {/* Tailwind v4 hỗ trợ ghi đè animation trực tiếp hoặc bạn có thể dùng CSS chuẩn */}
            <style jsx global>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
        </div>
    );
}
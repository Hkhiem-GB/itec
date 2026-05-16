"use client";

import {
    LifeBuoy, Search, Phone, Mail, MessageSquare,
    ChevronDown, FileText, ExternalLink
} from "lucide-react";

export default function SupportPage() {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pt-6 pb-20 px-4 transition-colors duration-300">
            <div className="max-w-4xl mx-auto">
                <header className="mb-10 text-center">
                    <div className="inline-flex items-center justify-center p-4 bg-red-600/10 rounded-full mb-4 border border-red-500/20">
                        <LifeBuoy size={32} className="text-red-500" />
                    </div>
                    <h1 className="text-4xl font-black uppercase tracking-tighter italic">
                        Trung tâm <span className="text-red-600">Hỗ trợ</span>
                    </h1>
                    <p className="text-zinc-500 mt-2 font-medium max-w-lg mx-auto">
                        Chúng tôi luôn ở đây để giúp đỡ. Tìm kiếm câu trả lời hoặc liên hệ trực tiếp với đội ngũ ITEC Esports.
                    </p>
                </header>

                {/* Thanh tìm kiếm */}
                <div className="relative mb-12 max-w-2xl mx-auto">
                    <input
                        type="text"
                        placeholder="Bạn đang gặp vấn đề gì? (VD: Đổi mật khẩu, Lỗi nạp thẻ...)"
                        className="w-full bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-14 pr-6 py-4 focus:border-red-600 outline-none transition-all shadow-lg text-sm"
                    />
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                    <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors">
                        Tìm kiếm
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {/* Contact Cards */}
                    <ContactCard icon={Phone} title="Hotline 24/7" desc="0123.456.789" action="Gọi ngay" />
                    <ContactCard icon={Mail} title="Email Hỗ trợ" desc="support@itec.edu.vn" action="Gửi Email" />
                    <ContactCard icon={MessageSquare} title="Discord Server" desc="Cộng đồng ITEC" action="Tham gia" />
                </div>

                {/* FAQ Section */}
                <div className="bg-white/60 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 backdrop-blur-xl">
                    <h2 className="text-xl font-black uppercase tracking-tight italic mb-6 flex items-center gap-2">
                        <FileText className="text-red-500" size={20} />
                        Câu hỏi thường gặp
                    </h2>

                    <div className="space-y-4">
                        <FAQItem question="Làm thế nào để lấy lại mật khẩu khi quên?" />
                        <FAQItem question="Thời gian xử lý báo cáo vi phạm là bao lâu?" />
                        <FAQItem question="Tôi có thể thay đổi tên Ingame của mình không?" />
                        <FAQItem question="Cách đăng ký tham gia các giải đấu hệ thống?" />
                    </div>
                </div>
            </div>
        </div>
    );
}

// UI Components con
function ContactCard({ icon: Icon, title, desc, action }: any) {
    return (
        <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex flex-col items-center text-center hover:border-red-500/50 transition-colors group">
            <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl mb-4 group-hover:bg-red-600/10 group-hover:text-red-500 transition-colors">
                <Icon size={24} />
            </div>
            <h3 className="font-bold mb-1">{title}</h3>
            <p className="text-sm text-zinc-500 mb-4">{desc}</p>
            <button className="text-red-600 text-xs font-bold uppercase tracking-wider flex items-center gap-1 hover:text-red-400 transition-colors">
                {action} <ExternalLink size={12} />
            </button>
        </div>
    );
}

function FAQItem({ question }: { question: string }) {
    return (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors flex justify-between items-center group">
            <span className="font-medium text-sm group-hover:text-red-500 transition-colors">{question}</span>
            <ChevronDown size={16} className="text-zinc-500" />
        </div>
    );
}
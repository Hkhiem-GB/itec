"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import {Target} from "lucide-react";

export default function AboutContent() {
    const { data: session } = useSession();

    return (
        <div className="relative min-h-screen flex flex-col">
            {/* 1. LỚP ẢNH NỀN (Sáng rõ & Cố định toàn trang) */}
            <div
                className="fixed inset-0 z-0"
                style={{
                    backgroundImage: "url('/about.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                {/* Lớp phủ 60% để ảnh sáng hơn, blur nhẹ 1px cho nghệ thuật */}
                <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-[1px]"></div>
            </div>

            {/* 2. NỘI DUNG CHÍNH */}
            <div className="relative z-10 flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

                {/* Header Section */}
                <div className="text-center mb-15">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight uppercase">
                        Về <span className="text-red-600">CLB Thể theo Điện tử ICTU</span>
                    </h1>
                    <div className="w-24 h-1 bg-red-600 mx-auto rounded-full shadow-[0_0_15px_rgba(220,38,38,0.6)] mb-6"></div>
                    <p className="text-zinc-100 text-lg max-w-3xl mx-auto leading-relaxed font-medium drop-shadow-md">
                        Được thành lập với sứ mệnh kết nối những trái tim chung nhịp đập thể thao điện tử, ITEC không chỉ là nơi giải trí sau giờ học, mà còn là bệ phóng cho những tài năng sinh viên tỏa sáng.
                    </p>
                </div>

                {/* 2. Sứ mệnh & Hoạt động (Card Glassmorphism) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
                    <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 hover:border-red-500/30 transition-all">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-4">Sứ mệnh</h2>
                        <p className="text-zinc-300 leading-relaxed">
                            Xây dựng một cộng đồng game thủ văn minh, chuyên nghiệp. Phá bỏ định kiến về việc chơi game, rèn luyện tư duy chiến thuật và kỹ năng làm việc nhóm.
                        </p>
                    </div>

                    <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 hover:border-red-500/30 transition-all">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-4">Hoạt động chính</h2>
                        <ul className="text-zinc-300 leading-relaxed space-y-3 font-medium">
                            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Tổ chức giải đấu nội bộ chuyên nghiệp</li>
                            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Hợp tác với nhiều đối tác uy tín</li>
                            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Viewing Party cho các giải đấu lớn</li>
                        </ul>
                    </div>

                    <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 hover:border-red-500/30 transition-all">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                            <img
                                src="/logo_viresa.png"
                                alt="Logo VISERA"
                                className="w-10 h-10 object-contain"
                            />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-4">Là thành viên của VIRESA Việt Nam</h2>
                        <p className="text-zinc-300 leading-relaxed">
                            Tự hào đồng hành cùng VIRESA, chúng tôi cam kết phát triển phong trào Thể thao điện tử theo chuẩn mực quốc gia. Kiến tạo môi trường rèn luyện chuyên nghiệp, mở ra cơ hội thi đấu và tạo bệ phóng vững chắc cho các tài năng trẻ vươn xa.
                        </p>
                    </div>

                    <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 hover:border-red-500/30 transition-all">
                        <div className="mb-4 text-red-500">
                            <Target size={28} />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-4">Tầm nhìn tương lai</h3>
                        <p className="text-zinc-300 leading-relaxed text-sm">
                            Trở thành câu lạc bộ Thể thao điện tử hàng đầu trong khối sinh viên. Không ngừng mở rộng quy mô, nâng tầm chất lượng giải đấu và đào tạo ra những thế hệ tuyển thủ xuất sắc cho nền Esports Việt Nam.
                        </p>
                    </div>
                </div>

                {/* 3. Ban Chủ Nhiệm (Căn giữa 3-2) */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-center text-white mb-5 uppercase tracking-wide drop-shadow-lg">Ban Chủ Nhiệm</h2>
                    <div className="flex flex-wrap justify-center gap-8">

                        {/* Member 1 */}
                        <div className="w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33.333%-2rem)] max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-500/50 transition-colors">
                            <div className="w-24 h-24 bg-zinc-800 rounded-full mb-4 overflow-hidden border-2 border-red-500/50 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
                                <img
                                    src="/khiem.jpg"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">Lý Hoàng Khiêm</h3>
                            <p className="text-red-500 text-sm font-semibold mb-3 uppercase">Phó Chủ Nhiệm</p>
                            <p className="text-zinc-300 text-sm">Quản lý hạ tầng kỹ thuật, website và hệ thống giải đấu.</p>
                        </div>

                        {/* Member 2 */}
                        <div className="w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33.333%-2rem)] max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-500/50 transition-colors">
                            <div className="w-24 h-24 bg-zinc-800 rounded-full mb-4 overflow-hidden border-2 border-zinc-700">
                                <img
                                    src="/Hanh.png"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">Lê Đức Hạnh</h3>
                            <p className="text-red-500 text-sm font-semibold mb-3 uppercase">Chủ Nhiệm CLB</p>
                            <p className="text-zinc-300 text-sm">Điều hành các hoạt động chung và định hướng phát triển.</p>
                        </div>

                        {/* Member 3 */}
                        <div className="w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33.333%-2rem)] max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-500/50 transition-colors">
                            <div className="w-24 h-24 bg-zinc-800 rounded-full mb-4 overflow-hidden border-2 border-zinc-700">
                                <img
                                    src="/cong.jpg"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">Hoàng Minh Công</h3>
                            <p className="text-red-500 text-sm font-semibold mb-3 uppercase">Phó Chủ Nhiệm</p>
                            <p className="text-zinc-300 text-sm">Chịu trách nhiệm đào tạo, quản lý trọng tài.</p>
                        </div>

                        {/* Member 4 */}
                        <div className="w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33.333%-2rem)] max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-500/50 transition-colors">
                            <div className="w-24 h-24 bg-zinc-800 rounded-full mb-4 overflow-hidden border-2 border-zinc-700">
                                <img
                                    src="LINK_ANH_CUA_BAN_GÁN_VÀO_ĐÂY"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">Lý Thu Thảo</h3>
                            <p className="text-red-500 text-sm font-semibold mb-3 uppercase">Ủy Viên</p>
                            <p className="text-zinc-300 text-sm">Hỗ trợ về mảng truyền thông.</p>
                        </div>

                        {/* Member 5 */}
                        <div className="w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33.333%-2rem)] max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-500/50 transition-colors">
                            <div className="w-24 h-24 bg-zinc-800 rounded-full mb-4 overflow-hidden border-2 border-zinc-700">
                                <img
                                    src="LINK_ANH_CUA_BAN_GÁN_VÀO_ĐÂY"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">Tên Ủy Viên 2</h3>
                            <p className="text-red-500 text-sm font-semibold mb-3 uppercase">Ủy Viên</p>
                            <p className="text-zinc-300 text-sm">Phụ trách hậu cần và điều phối giải đấu.</p>
                        </div>
                    </div>
                </div>

                {/* 3. Hoạt Động */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-center text-white mb-5 uppercase tracking-wide drop-shadow-lg">Hoạt Động Nổi Bật</h2>
                    <div className="flex flex-wrap justify-center gap-8">
                        <p className="text-white font-light">Coming Soon</p>
                    </div>
                </div>

                {/* 4. Call to Action (Ẩn khi đã đăng nhập) */}
                {!session && (
                    <div className="bg-gradient-to-r from-red-900/60 to-zinc-900/80 backdrop-blur-xl border border-red-900/50 rounded-3xl p-10 text-center mt-20 shadow-2xl">
                        <h2 className="text-3xl font-bold text-white mb-4">Sẵn sàng nhập cuộc?</h2>
                        <p className="text-zinc-100 mb-8 max-w-2xl mx-auto font-medium">
                            Dù bạn là một player tay to hay đam mê tổ chức sự kiện, ITEC luôn chào đón bạn.
                        </p>
                        <Link href="/register" className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                            Gia Nhập Ngay
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
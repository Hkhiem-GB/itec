import {
    Users, FileText, Trophy, AlertTriangle,
    TrendingUp, Activity, Clock
} from "lucide-react";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post"; // Import model Post
import Tournament from "@/models/Tournament"; // Import model Tournament
import Report from "@/models/Report"; // Import model Report
import { auth } from "@/auth";

async function getDashboardData() {
    await connectDB();

    // 1. THỐNG KÊ TỔNG SỐ LƯỢNG THỰC TẾ
    // Chạy song song cả 4 query bằng Promise.all để trang load nhanh hơn
    const [totalUsers, totalPosts, activeTournaments, pendingReports] = await Promise.all([
        User.countDocuments(),
        Post.countDocuments(), // Tùy logic bạn có thể đếm { status: "published" }
        Tournament.countDocuments({ status: { $in: ["upcoming", "ongoing"] } }), // Chỉ đếm giải đang/sắp diễn ra
        Report.countDocuments({ status: "pending" }) // Chỉ đếm báo cáo chưa xử lý
    ]);

    // 2. LẤY 4 HOẠT ĐỘNG MỚI NHẤT (User mới đăng ký)
    const newestUsers = await User.find().sort({ createdAt: -1 }).limit(4).lean();

    const recentActivities = newestUsers.map((u: any) => {
        const dateObj = new Date(u.createdAt);
        const timeString = `${dateObj.getHours()}:${dateObj.getMinutes().toString().padStart(2, '0')} - ${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

        return {
            id: u._id.toString(),
            action: `vừa gia nhập (${u.role})`,
            user: u.username,
            time: timeString,
        };
    });

    // 3. LOGIC BIỂU ĐỒ 7 NGÀY QUA
    const chartData = [0, 0, 0, 0, 0, 0, 0];
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentUsersForChart = await User.find({ createdAt: { $gte: sevenDaysAgo } }).lean();

    recentUsersForChart.forEach((user: any) => {
        const dayIndex = new Date(user.createdAt).getDay();
        const mappedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        chartData[mappedIndex]++;
    });

    // Tính toán chiều cao biểu đồ (đảm bảo ít nhất 8% để vạch không bị biến mất)
    const displayChartData = chartData.map(val => val > 0 ? Math.min(val * 25, 100) : 8);

    return {
        totalUsers,
        totalPosts,
        activeTournaments,
        pendingReports,
        chartData: displayChartData,
        recentActivities
    };
}

export default async function AdminDashboard() {
    const session = await auth();
    const data = await getDashboardData();

    return (
        <div className="space-y-6">

            {/* PHẦN CHÀO MỪNG CÁ NHÂN HÓA */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm">
                <h1 className="text-3xl font-black uppercase text-zinc-900 mb-2 tracking-tight">
                    Tổng quan <span className="text-red-600">Hệ thống</span>
                </h1>
                <p className="text-zinc-500 font-medium text-sm">
                    Chào mừng <span className="text-red-600 font-bold">{session?.user?.name || "Quản trị viên"}</span> quay trở lại. Hãy chọn một chức năng bên thanh menu để bắt đầu làm việc!
                </p>
            </div>

            {/* THẺ THỐNG KÊ NHANH */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Thành Viên" value={data.totalUsers} icon={Users} trend="Thành viên" color="text-blue-600" bg="bg-blue-50" />
                <StatCard title="Bài Viết Đã Đăng" value={data.totalPosts} icon={FileText} trend="Bài viết" color="text-emerald-600" bg="bg-emerald-50" />
                <StatCard title="Giải Đấu Đang/Sắp" value={data.activeTournaments} icon={Trophy} trend="Hoạt động" color="text-amber-600" bg="bg-amber-50" />
                <StatCard title="Báo Cáo Chờ Xử Lý" value={data.pendingReports} icon={AlertTriangle} trend="Cần duyệt" color="text-red-600" bg="bg-red-50" alert={data.pendingReports > 0} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* BIỂU ĐỒ TRUY CẬP */}
                <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                                <TrendingUp className="text-red-600" size={20} /> Đăng ký mới (7 ngày qua)
                            </h2>
                        </div>
                    </div>

                    {/* VÙNG BIỂU ĐỒ */}
                    <div className="h-48 flex items-end justify-between gap-4 px-2">
                        {data.chartData.map((value, index) => (
                            <div key={index} className="w-full relative group flex flex-col justify-end h-full">
                                <div
                                    className="w-full bg-red-100 hover:bg-red-600 rounded-t-xl transition-all duration-500 relative"
                                    style={{ height: `${value}%` }}
                                ></div>
                            </div>
                        ))}
                    </div>
                    {/* TRỤC X (THỨ TRONG TUẦN) */}
                    <div className="flex justify-between mt-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest px-2 border-t border-zinc-100 pt-4">
                        <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
                    </div>
                </div>

                {/* HOẠT ĐỘNG MỚI */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm flex flex-col">
                    <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2 mb-8">
                        <Activity className="text-red-600" size={20} /> Hoạt động mới
                    </h2>

                    <div className="flex-1 space-y-6">
                        {data.recentActivities.length > 0 ? data.recentActivities.map((activity) => (
                            <div key={activity.id} className="flex items-start gap-4 group">
                                <div className="p-3 bg-zinc-50 rounded-2xl shrink-0 text-zinc-400 group-hover:text-red-600 group-hover:bg-red-50 transition-colors">
                                    <Clock size={16} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-zinc-900">
                                        {activity.user} <span className="font-medium text-zinc-500 text-xs italic">{activity.action}</span>
                                    </p>
                                    <p className="text-[10px] text-zinc-400 font-bold mt-1 uppercase tracking-wider">{activity.time}</p>
                                </div>
                            </div>
                        )) : (
                            <p className="text-zinc-500 text-sm italic">Chưa có hoạt động mới nào.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// COMPONENT CARD THỐNG KÊ (LIGHT THEME)
function StatCard({ title, value, icon: Icon, trend, color, bg, alert }: any) {
    return (
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm relative overflow-hidden group hover:border-zinc-300 hover:shadow-md transition-all duration-300">
            {/* Đèn báo nhấp nháy đỏ (chỉ hiện khi có Báo cáo chưa xử lý    ) */}
            {alert && <div className="absolute top-6 right-6 w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></div>}
            {alert && <div className="absolute top-6 right-6 w-2.5 h-2.5 bg-red-600 rounded-full"></div>}

            <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded-2xl ${bg} ${color} transition-transform group-hover:scale-110 duration-500`}>
                    <Icon size={20} />
                </div>
                <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider ${alert ? 'bg-red-50 text-red-600' : 'bg-zinc-100 text-zinc-500'}`}>
                    {trend}
                </span>
            </div>
            <div>
                <p className="text-4xl font-black text-zinc-900">{value}</p>
                <h3 className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{title}</h3>
            </div>
        </div>
    );
}
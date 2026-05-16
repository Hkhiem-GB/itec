"use client";

import {useEffect, useState} from "react";
import {
    User,
    Lock,
    Bell,
    Monitor,
    Smartphone,
    ChevronRight,
    Save,
    CheckCircle2,
    ShieldAlert,
    Eye,
    EyeOff,
    Loader2
} from "lucide-react";
import { useTheme } from "next-themes";
import {useSession} from "next-auth/react";

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState("account"); // account | security | notifications | appearance
    const [successMessage, setSuccessMessage] = useState("");
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);


    const menuItems = [
        { id: "account", label: "Tài khoản", icon: User },
        { id: "security", label: "Bảo mật", icon: Lock },
        { id: "notifications", label: "Thông báo", icon: Bell },
        { id: "appearance", label: "Giao diện", icon: Monitor },
    ];

    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        // 1. Lưu thông tin tài khoản (nếu đang ở tab account)
        if (activeSection === "account") {
            setIsSaving(true);
            try {
                const res = await fetch("/api/user/profile", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username: userData.username,
                        // fullName: userData.fullName // (Nhớ thêm trường này vào MongoDB Schema nếu bạn muốn lưu tên thật nhé)
                    }),
                });

                if (res.ok) {
                    await update({ name: userData.username }); // Cập nhật session Navbar
                    setSuccessMessage("Đã lưu hồ sơ thành công!");
                    setTimeout(() => setSuccessMessage(""), 3000);
                } else {
                    setSuccessMessage("Lỗi khi lưu dữ liệu!");
                }
            } catch (error) {
                console.error("Lỗi:", error);
            } finally {
                setIsSaving(false);
            }
        }
    };

    const [passwords, setPasswords] = useState({
        current: "",
        new: "",
        confirm: ""
    });
    const [isChangingPass, setIsChangingPass] = useState(false);
    const [passError, setPassError] = useState("");

    // 2. Hàm xử lý gửi yêu cầu đổi mật khẩu
    const handleChangePassword = async () => {
        setPassError("");

        // Validate cơ bản ở Client
        if (!passwords.current || !passwords.new || !passwords.confirm) {
            setPassError("Vui lòng điền đầy đủ thông tin.");
            return;
        }
        if (passwords.new !== passwords.confirm) {
            setPassError("Mật khẩu xác nhận không khớp.");
            return;
        }

        setIsChangingPass(true);
        try {
            const res = await fetch("/api/user/change-password", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword: passwords.current,
                    newPassword: passwords.new
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccessMessage("Đã cập nhật mật khẩu thành công!");
                setPasswords({ current: "", new: "", confirm: "" }); // Xóa trắng form
                setTimeout(() => setSuccessMessage(""), 3000);
            } else {
                setPassError(data.message || "Đổi mật khẩu thất bại.");
            }
        } catch (error) {
            setPassError("Lỗi kết nối đến máy chủ.");
        } finally {
            setIsChangingPass(false);
        }
    };

    const { data: session, update } = useSession();
    // State lưu dữ liệu tài khoản
    const [userData, setUserData] = useState({
        username: "",
        email: "",
        avatar: "",
    });
    // Fetch dữ liệu khi load trang Settings
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("/api/user/profile");
                if (res.ok) {
                    const data = await res.json();
                    setUserData({
                        username: data.username || "",
                        email: data.email || "",
                        avatar: data.avatar || "",
                    });
                }
            } catch (error) {
                console.error("Lỗi lấy dữ liệu:", error);
            }
        };
        fetchProfile();
    }, []);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 pt-6 pb-20 px-4">
            <div className="max-w-6xl mx-auto">
                <header className="mb-10">
                    <h1 className="text-4xl font-black uppercase tracking-tighter italic">
                        Cấu hình <span className="text-red-600">Hệ thống</span>
                    </h1>
                    <p className="text-zinc-500 mt-2 font-medium">Tùy chỉnh thông tin và thiết lập bảo mật cấp cao của bạn.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* BÊN TRÁI: THANH ĐIỀU HƯỚNG */}
                    <aside className="lg:col-span-3 space-y-2">
                        <nav className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-2 backdrop-blur-sm">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveSection(item.id)}
                                        className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-bold transition-all group ${
                                            activeSection === item.id
                                                ? "bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.3)]"
                                                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon size={18} />
                                            <span className="text-xs uppercase tracking-widest">{item.label}</span>
                                        </div>
                                        <ChevronRight size={16} className={`transition-transform ${activeSection === item.id ? "rotate-90" : "opacity-0 group-hover:opacity-100"}`} />
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    {/* BÊN PHẢI: KHU VỰC NỘI DUNG */}
                    <main className="lg:col-span-9">
                        <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden min-h-[500px]">
                            {/* Hiệu ứng ánh sáng nền */}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/5 rounded-full blur-[100px] -mr-48 -mt-48 pointer-events-none"></div>

                            {/* THÔNG BÁO THÀNH CÔNG */}
                            {successMessage && (
                                <div className="mb-6 flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-500 px-4 py-3 rounded-xl animate-in slide-in-from-top-4 duration-300">
                                    <CheckCircle2 size={18} />
                                    <span className="text-sm font-bold">{successMessage}</span>
                                </div>
                            )}

                            {/* SECTION 1: ACCOUNT */}
                            {activeSection === "account" && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <SectionHeader title="Hồ sơ cá nhân" description="Quản lý tên hiển thị và các thông tin cơ bản trên hệ thống." />
                                    <div className="space-y-6">
                                        <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
                                            {/* Khối hiển thị Avatar */}
                                            <div className="relative">
                                                <div className="w-24 h-24 rounded-2xl bg-zinc-800 border-2 border-zinc-700 overflow-hidden shadow-2xl">
                                                    <img
                                                        src={userData.avatar || session?.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`}
                                                        alt="Avatar"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                {/* Nút đổi ảnh (Tạm thời là UI, bạn có thể áp dụng logic input file như ở Profile sau) */}
                                                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center border-2 border-zinc-950 cursor-pointer hover:bg-red-700 transition-colors">
                                                    <Monitor size={14} />
                                                </div>
                                            </div>

                                            {/* Khối Input thông tin */}
                                            <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <InputBox
                                                    label="Tên hiển thị Ingame"
                                                    placeholder="VD: Faker_ITEC"
                                                    value={userData.username}
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUserData({...userData, username: e.target.value})}
                                                />
                                                <div className="md:col-span-2">
                                                    <InputBox
                                                        label="Địa chỉ Email"
                                                        placeholder="email@example.com"
                                                        value={userData.email}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* SECTION 2: SECURITY (NƠI ĐỔI MẬT KHẨU) */}
                            {activeSection === "security" && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <SectionHeader title="Bảo mật cấp cao" description="Nâng cấp mật khẩu và kích hoạt các lớp bảo vệ đấu thủ." />

                                    <div className="space-y-8">
                                        {/* Group Đổi mật khẩu */}
                                        <div className="p-6 bg-zinc-950/50 border border-zinc-800 rounded-2xl space-y-6">
                                            <h3 className="text-sm font-bold uppercase tracking-widest text-red-500 flex items-center gap-2">
                                                <ShieldAlert size={16} /> Thay đổi mật khẩu mới
                                            </h3>

                                            {/* Khu vực hiển thị thông báo lỗi (passError đã khai báo ở state) */}
                                            {passError && (
                                                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl animate-in slide-in-from-top-2">
                                                    <p className="text-red-500 text-xs font-bold">{passError}</p>
                                                </div>
                                            )}

                                            <div className="space-y-4">
                                                <InputBox
                                                    label="Mật khẩu hiện tại (Hoặc mã tạm)"
                                                    type="password"
                                                    placeholder="••••••••"
                                                    value={passwords.current}
                                                    onChange={(e: any) => setPasswords({...passwords, current: e.target.value})}
                                                />
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <InputBox
                                                        label="Mật khẩu mới"
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={passwords.new}
                                                        onChange={(e: any) => setPasswords({...passwords, new: e.target.value})}
                                                    />
                                                    <InputBox
                                                        label="Xác nhận mật khẩu mới"
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={passwords.confirm}
                                                        onChange={(e: any) => setPasswords({...passwords, confirm: e.target.value})}
                                                    />
                                                </div>
                                            </div>

                                            {/* Nút submit có hiệu ứng Loading */}
                                            <button
                                                onClick={handleChangePassword}
                                                disabled={isChangingPass}
                                                className="w-full bg-red-600 text-white font-black py-4 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.2)] hover:bg-red-700 transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isChangingPass ? (
                                                    <>
                                                        <Loader2 size={16} className="animate-spin" /> Đang xử lý...
                                                    </>
                                                ) : (
                                                    "Cập nhật bảo mật"
                                                )}
                                            </button>
                                        </div>

                                        {/* Mockup 2FA */}
                                        <div className="flex items-center justify-between p-6 border border-zinc-800 rounded-2xl bg-zinc-950/30">
                                            <div className="flex gap-4">
                                                <div className="p-3 bg-red-600/10 rounded-xl border border-red-500/20">
                                                    <Smartphone className="text-red-600" size={24} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm">Xác thực 2 yếu tố (2FA)</p>
                                                    <p className="text-[11px] text-zinc-500 mt-1 uppercase tracking-wider">Tăng cường bảo vệ tài khoản qua tin nhắn SMS.</p>
                                                </div>
                                            </div>
                                            <ToggleButton />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* SECTION 3: NOTIFICATIONS */}
                            {activeSection === "notifications" && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <SectionHeader title="Thông báo hệ thống" description="Kiểm soát cách bạn nhận tin tức về giải đấu và sự kiện." />
                                    {/*<div className="space-y-4">*/}
                                    {/*    <NotificationRow title="Nhắc nhở trận đấu" description="Thông báo khi giải đấu bạn tham gia sắp bắt đầu." checked />*/}
                                    {/*    <NotificationRow title="Tin tức ITEC Esports" description="Nhận các bản tin và hoạt động mới nhất của CLB." />*/}
                                    {/*    <NotificationRow title="Cập nhật thứ hạng" description="Thông báo khi vị trí của bạn trên bảng xếp hạng thay đổi." checked />*/}
                                    {/*</div>*/}
                                    <div className="space-y-8 text-center text-white text-xl align-sub">
                                        <p>Đang trong quá trình hoàn thiện</p>
                                    </div>
                                </div>
                            )}

                            {/*SECTION 4: THEME*/}
                            {activeSection === "appearance" && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <SectionHeader title="Tùy chỉnh giao diện" description="Cá nhân hóa trải nghiệm hiển thị theo phong cách của riêng bạn." />

                                    <div className="space-y-8 text-center text-white text-xl align-sub">
                                        <p>Đang trong quá trình hoàn thiện</p>
                                    </div>
                                </div>
                            )}

                            {/* FOOTER: NÚT LƯU CHUNG */}
                            <div className="mt-12 pt-6 border-t border-zinc-800 flex justify-end gap-4">
                                <button
                                    onClick={handleSave}
                                    className="bg-white text-black hover:bg-red-600 hover:text-white px-8 py-2.5 rounded-xl font-black uppercase tracking-wider transition-all shadow-lg active:scale-95 text-sm"
                                >
                                    <div className="flex items-center gap-2">
                                        <Save size={18} /> Lưu thiết lập
                                    </div>
                                </button>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

// CÁC COMPONENT CON (UI REUSABLE)
function SectionHeader({ title, description }: { title: string; description: string }) {
    return (
        <div className="mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight italic">
                {title}
            </h2>
            <p className="text-zinc-500 text-sm mt-1 font-medium">{description}</p>
        </div>
    );
}

function InputBox({ label, placeholder, type = "text", disabled = false, value, onChange }: any) {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    // Nếu type truyền vào là password, ta sẽ linh hoạt đổi nó thành text khi bấm nút
    const isPasswordType = type === "password";
    const currentType = isPasswordType && isPasswordVisible ? "text" : type;

    return (
        <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">{label}</label>
            <div className="relative">
                <input
                    type={currentType}
                    placeholder={placeholder}
                    disabled={disabled}
                    value={value}
                    onChange={onChange}
                    className={`w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 focus:border-red-600 outline-none transition-all placeholder:text-zinc-800 text-sm font-medium ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${isPasswordType ? 'pr-12' : ''}`}
                />

                {/* Chỉ hiển thị nút Show/Hide nếu đây là ô nhập Mật khẩu */}
                {isPasswordType && (
                    <button
                        type="button"
                        onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                        {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                )}
            </div>
        </div>
    );
}

function ToggleButton({ checked = false }: { checked?: boolean }) {
    const [isOn, setIsOn] = useState(checked);
    return (
        <button
            onClick={() => setIsOn(!isOn)}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isOn ? 'bg-red-600' : 'bg-zinc-800'}`}
        >
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${isOn ? 'translate-x-6' : 'translate-x-0'}`}></div>
        </button>
    );
}

function NotificationRow({ title, description, checked = false }: any) {
    return (
        <div className="flex items-center justify-between p-5 border border-zinc-800/50 rounded-2xl bg-zinc-900/20 hover:bg-zinc-900/40 transition-all">
            <div className="pr-4">
                <p className="font-bold text-sm text-zinc-200">{title}</p>
                <p className="text-xs text-zinc-500 mt-1 font-medium">{description}</p>
            </div>
            <ToggleButton checked={checked} />
        </div>
    );
}


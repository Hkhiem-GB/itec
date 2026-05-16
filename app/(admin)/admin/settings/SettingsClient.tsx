"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    User as UserIcon, Lock, Bell, Monitor, Save, ShieldCheck, Mail,
    Camera, Check, Palette, ShieldAlert, X, ChevronRight, Trash2
} from "lucide-react";
import toast from "react-hot-toast";

// --- ĐỊNH NGHĨA INTERFACE CHUẨN ---
export interface IUser {
    username: string;
    email: string;
    role?: string;
    position?: string;
    avatar?: string;
    settings?: {
        notifications?: {
            email: boolean;
            push: boolean;
            reports: boolean;
        };
    };
}

export default function SettingsClient({ user }: { user: IUser }) {
    const [activeTab, setActiveTab] = useState("profile");
    const router = useRouter();

    const menuItems = [
        { id: "profile", label: "Hồ sơ cá nhân", icon: <UserIcon size={20} /> },
        { id: "account", label: "Bảo mật & Mật khẩu", icon: <Lock size={20} /> },
        { id: "system", label: "Cấu hình hệ thống", icon: <Monitor size={20} /> },
        { id: "notifications", label: "Trung tâm thông báo", icon: <Bell size={20} /> },
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col w-full">
            {/* --- HEADER (FULL TRÀN BIÊN) --- */}
            <div className="px-6 lg:px-10 py-6 border-b border-zinc-200">
                <div className="flex flex-col gap-1 w-full">
                    <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900">
                        Cài đặt <span className="text-red-600">Hệ thống</span>
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium italic">Quản trị viên: {user.username}</p>
                </div>
            </div>

            {/* --- MAIN LAYOUT (FULL CHIỀU DÀI VÀ RỘNG) --- */}
            <div className="flex flex-1 w-full flex-col lg:flex-row">

                {/* --- SIDEBAR NAV (TO HƠN) --- */}
                <nav className="w-full lg:w-80 xl:w-[360px] p-6 lg:p-8 lg:border-r border-zinc-200 space-y-1.5 shrink-0">
                    <p className="text-[10px] font-black uppercase text-zinc-400 mb-4 px-4 tracking-[0.2em]">Danh mục quản lý</p>
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold transition-all ${
                                activeTab === item.id
                                    ? "bg-red-50 text-red-600 shadow-sm"
                                    : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                            }`}
                        >
                            <div className="flex items-center gap-4">
                                {item.icon}
                                <span className="text-sm uppercase tracking-wider">{item.label}</span>
                            </div>
                            <ChevronRight size={18} className={activeTab === item.id ? "opacity-100" : "opacity-0 transition-opacity"} />
                        </button>
                    ))}
                </nav>

                {/* --- CONTENT AREA (ÉP TRÀN 100% W-FULL) --- */}
                <main className="flex-1 p-6 lg:p-10 xl:p-12 overflow-y-auto w-full">
                    <div className="w-full h-full">
                        {activeTab === "profile" && <ProfileSection user={user} router={router} />}
                        {activeTab === "account" && <SecuritySection />}
                        {activeTab === "system" && <SystemSection />}
                        {activeTab === "notifications" && <NotificationSection user={user} />}
                    </div>
                </main>
            </div>
        </div>
    );
}

// --- 1. PROFILE SECTION ---
function ProfileSection({ user, router }: { user: IUser; router: ReturnType<typeof useRouter> }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [formData, setFormData] = useState({
        username: user.username || "",
        avatar: user.avatar || "",
        position: user.position || "Chưa xác định",
    });

    const handleSave = async () => {
        if (!formData.username.trim()) return toast.error("Tên không được để trống!");

        setIsLoading(true);
        try {
            const res = await fetch("/api/user/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "profile", data: formData }),
            });
            if (res.ok) {
                toast.success("Đã cập nhật hồ sơ thành công!");
                setIsEditing(false);
                router.refresh();
            } else {
                toast.error("Có lỗi xảy ra khi lưu!");
            }
        } catch (error) {
            toast.error("Lỗi kết nối máy chủ!");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500 w-full">
            <div className="flex justify-between items-center">
                <header>
                    <h2 className="text-2xl font-black uppercase italic text-zinc-900">Thông tin cá nhân</h2>
                    <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-1">Dữ liệu định danh trên hệ thống ITEC</p>
                </header>
                <button
                    onClick={() => {
                        setIsEditing(!isEditing);
                        // Reset lại data nếu hủy chỉnh sửa
                        if (isEditing) {
                            setFormData({
                                username: user.username || "",
                                avatar: user.avatar || "",
                                position: user.position || "Chưa xác định",
                            });
                        }
                    }}
                    className={`px-5 py-3 rounded-2xl transition-all shadow-sm flex items-center gap-2 font-black uppercase text-[10px] tracking-widest ${isEditing ? "bg-zinc-900 text-white hover:bg-black" : "bg-zinc-50 text-zinc-600 border border-zinc-200 hover:text-red-600 hover:bg-red-50"}`}
                >
                    {isEditing ? <><X size={16}/> Hủy sửa</> : <><Palette size={16}/> Chỉnh sửa</>}
                </button>
            </div>

            <div className="flex flex-col xl:flex-row items-center gap-10 py-8 border-y border-zinc-200 w-full">

                {/* --- KHU VỰC SỬA AVATAR --- */}
                <div className="relative shrink-0 flex flex-col items-center gap-3">
                    <div className="w-36 h-36 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-xl bg-zinc-100 flex items-center justify-center relative group">
                        {formData.avatar ?
                            <img src={formData.avatar} className="w-full h-full object-cover" alt="Avatar" /> :
                            <UserIcon size={56} className="text-zinc-300" />}

                        {isEditing && (
                            <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white cursor-pointer transition-all opacity-0 group-hover:opacity-100">
                                <Camera size={26} className="mb-1" />
                                <span className="text-[10px] font-black uppercase">Đổi ảnh</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        // KIỂM TRA DUNG LƯỢNG (Giới hạn 2MB)
                                        if (file.size > 2 * 1024 * 1024) {
                                            toast.error("Ảnh quá nặng! Vui lòng chọn ảnh dưới 2MB.");
                                            return;
                                        }

                                        const reader = new FileReader();
                                        reader.onloadend = () => setFormData({...formData, avatar: reader.result as string});
                                        reader.readAsDataURL(file);
                                    }
                                }}/>
                            </label>
                        )}
                    </div>

                    {/* NÚT XÓA ẢNH (Chỉ hiện khi đang Edit và Đã có ảnh) */}
                    {isEditing && formData.avatar && (
                        <button
                            onClick={() => setFormData({...formData, avatar: ""})}
                            className="text-[10px] font-black uppercase text-red-500 hover:text-red-700 transition-colors flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg"
                        >
                            <Trash2 size={12} /> Xóa ảnh
                        </button>
                    )}
                </div>

                {/* --- KHU VỰC THÔNG TIN TEXT --- */}
                <div className="text-center xl:text-left space-y-4 flex-1 w-full">
                    <div className="space-y-1 w-full">
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em]">Họ và Tên</p>
                        {isEditing ? (
                            <input
                                value={formData.username}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, username: e.target.value})}
                                className="text-3xl md:text-4xl font-black text-zinc-900 uppercase tracking-tighter italic bg-transparent border-b-2 border-red-600 outline-none w-full py-1"
                                placeholder="Nhập họ và tên..."
                            />
                        ) : (
                            <h3 className="text-3xl md:text-4xl font-black text-zinc-900 uppercase tracking-tighter italic">{formData.username}</h3>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center xl:justify-start gap-3">
                        <span className="px-4 py-2 bg-zinc-900 text-white text-xs font-black uppercase tracking-widest rounded-xl">
                            {user.role || 'Admin'}
                        </span>
                        <span className="px-4 py-2 border border-zinc-200 text-zinc-500 text-xs font-black uppercase tracking-widest rounded-xl">
                            ITEC Esports Club
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
                <InputGroup
                    label="Chức vụ tại Câu lạc bộ"
                    value={formData.position}
                    disabled
                    icon={<ShieldCheck className="text-red-600" size={20}/>}
                />
                <InputGroup
                    label="Địa chỉ Email"
                    value={user.email}
                    icon={<Mail className="text-red-600" size={20}/>}
                    disabled
                />
            </div>

            {isEditing && (
                <div className="pt-4 flex justify-end w-full animate-in slide-in-from-bottom-2">
                    <button onClick={handleSave} disabled={isLoading} className="flex items-center gap-3 bg-red-600 text-white px-12 py-4 rounded-2xl font-black uppercase text-sm tracking-[0.2em] hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 active:scale-95 disabled:opacity-50">
                        <Save size={20} /> {isLoading ? "Đang lưu..." : "Cập nhật hồ sơ"}
                    </button>
                </div>
            )}
        </div>
    );
}

// --- 2. SECURITY SECTION ---
function SecuritySection() {
    const [isLoading, setIsLoading] = useState(false);
    const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "", confirm: "" });

    const handleUpdatePassword = async () => {
        if (!passwords.oldPassword || !passwords.newPassword || !passwords.confirm) return toast.error("Hãy nhập đủ mật khẩu!");
        if (passwords.newPassword !== passwords.confirm) return toast.error("Xác nhận mật khẩu sai!");

        setIsLoading(true);
        try {
            const res = await fetch("/api/user/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "security", data: passwords }),
            });
            if (res.ok) {
                toast.success("Mật khẩu mới đã được thiết lập!");
                setPasswords({ oldPassword: "", newPassword: "", confirm: "" });
            } else {
                const data = await res.json();
                toast.error(data.error);
            }
        } finally { setIsLoading(false); }
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-500 w-full">
            <header>
                <h2 className="text-2xl font-black uppercase italic text-zinc-900">Bảo mật tài khoản</h2>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-1">Nên thay đổi mật khẩu định kỳ 6 tháng một lần</p>
            </header>

            {/* Đã xóa giới hạn xl:w-2/3 để Full chiều dài */}
            <div className="space-y-8 w-full">
                <InputGroup label="Mật khẩu hiện tại" type="password" value={passwords.oldPassword} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswords({...passwords, oldPassword: e.target.value})} icon={<Lock size={20}/>} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                    <InputGroup label="Mật khẩu mới" type="password" value={passwords.newPassword} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswords({...passwords, newPassword: e.target.value})} icon={<ShieldCheck size={20}/>} />
                    <InputGroup label="Xác nhận lại" type="password" value={passwords.confirm} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswords({...passwords, confirm: e.target.value})} icon={<Check size={20}/>} />
                </div>
                <button onClick={handleUpdatePassword} disabled={isLoading} className="w-full md:w-fit bg-zinc-900 text-white px-12 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-red-600 transition-all shadow-lg">
                    Lưu mật khẩu mới
                </button>
            </div>
        </div>
    );
}

// --- 3. SYSTEM SECTION ---
function SystemSection() {
    return (
        <div className="space-y-10 animate-in fade-in duration-500 w-full">
            <header>
                <h2 className="text-2xl font-black uppercase italic text-zinc-900">Cấu hình Hệ thống</h2>
            </header>
            <div className="p-8 bg-zinc-50 border border-zinc-200 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-6 group w-full">
                <div className="space-y-1">
                    <p className="text-sm font-black text-zinc-900 uppercase tracking-tight">Chế độ bảo trì (Maintenance)</p>
                    <p className="text-xs text-zinc-500 font-medium">Tạm đóng website với người dùng ngoài CLB.</p>
                </div>
                <ToggleSwitch />
            </div>
        </div>
    );
}

// --- 4. NOTIFICATION SECTION ---
function NotificationSection({ user }: { user: IUser }) {
    const [settings, setSettings] = useState(user.settings?.notifications || { email: true, push: false, reports: true });

    const toggle = async (key: keyof typeof settings) => {
        const newSettings = { ...settings, [key]: !settings[key] };
        setSettings(newSettings);
        await fetch("/api/user/update", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: "notifications", data: newSettings }),
        });
        toast.success("Tùy chọn đã lưu!");
    };



    return (
        <div className="space-y-10 animate-in fade-in duration-500 w-full">
            <header>
                <h2 className="text-2xl font-black uppercase italic text-zinc-900">Thông báo</h2>
            </header>
            {/* Sử dụng grid-cols-2 trên màn hình lớn để lấp đầy khoảng trống */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                <NotificationItem icon={<Mail className="text-blue-500" size={24}/>} title="Thông báo Email" desc="Giải đấu & Sự kiện CLB" active={settings.email} onToggle={() => toggle('email')} />
                <NotificationItem icon={<ShieldAlert className="text-red-500" size={24}/>} title="Cảnh báo Báo cáo" desc="Thông báo khi có report mới" active={settings.reports} onToggle={() => toggle('reports')} />
            </div>
        </div>
    );
}

// --- TRỢ THỦ UI ---
interface NotificationItemProps {
    icon: React.ReactNode;
    title: string;
    desc: string;
    active: boolean;
    onToggle: () => void;
}

function NotificationItem({ icon, title, desc, active, onToggle }: NotificationItemProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white border border-zinc-200 rounded-[2rem] transition-all hover:border-red-600/30 gap-6 w-full shadow-sm">
            <div className="flex items-center gap-5">
                <div className="p-4 bg-zinc-50 rounded-[1.2rem] shrink-0">{icon}</div>
                <div>
                    <p className="text-sm font-black text-zinc-900 uppercase">{title}</p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">{desc}</p>
                </div>
            </div>
            <ToggleSwitch active={active} onChange={onToggle} />
        </div>
    );
}

interface ToggleSwitchProps {
    active?: boolean;
    onChange?: () => void;
}

function ToggleSwitch({ active, onChange }: ToggleSwitchProps) {
    return (
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input type="checkbox" className="sr-only peer" checked={active} onChange={onChange} />
            <div className="w-14 h-7 bg-zinc-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-red-600 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all shadow-inner"></div>
        </label>
    );
}

interface InputGroupProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon: React.ReactNode;
}

function InputGroup({ label, icon, ...props }: InputGroupProps) {
    return (
        <div className="space-y-3 group w-full">
            <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-[0.2em]">{label}</label>
            <div className="relative w-full">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 transition-colors text-zinc-400 group-focus-within:text-red-600">{icon}</div>
                <input {...props} className="w-full bg-zinc-50 border border-zinc-200 rounded-[1.5rem] pl-14 pr-6 py-4 md:py-5 text-sm font-bold text-zinc-900 focus:border-red-600 focus:bg-white outline-none transition-all disabled:opacity-50" />
            </div>
        </div>
    );
}
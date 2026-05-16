import Link from "next/link";
import { AlertOctagon, ArrowLeft } from "lucide-react";

export default function AdminNotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
            <div className="p-6 bg-red-600/10 rounded-full mb-6">
                <AlertOctagon size={64} className="text-red-600" />
            </div>
            <h1 className="text-4xl font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-2">
                404 - Không tìm thấy
            </h1>
            <p className="text-zinc-500 font-medium mb-8 max-w-md">
                Khu vực quản trị này chưa được xây dựng hoặc đường dẫn không tồn tại. Vui lòng quay lại bảng điều khiển.
            </p>
            <Link
                href="/admin"
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-red-600/20"
            >
                <ArrowLeft size={18} /> Về Dashboard Admin
            </Link>
        </div>
    );
}
import connectDB from "@/lib/mongodb";
import Report from "@/models/Report";
import "@/models/User";
import ReportManagerClient from "./ReportManagerClient";

async function getReports() {
    await connectDB();

    // Lấy báo cáo và DÙNG POPULATE để nhúng thông tin User vào
    const rawReports = await Report.find()
        .populate("reporterId", "name email avatar")
        .sort({ createdAt: -1 })
        .lean();

    return JSON.parse(JSON.stringify(rawReports));
}

export default async function ReportsPage() {
    const reports = await getReports();

    return (
        <div className="p-2 sm:p-4">
            <ReportManagerClient reports={reports} />
        </div>
    );
}
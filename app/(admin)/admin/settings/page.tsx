import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { auth } from "@/auth";
import SettingsClient from "./SettingsClient";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
    const session = await auth();
    if (!session || !session.user?.email) redirect("/login");

    await connectDB();
    const currentUser = await User.findOne({ email: session.user.email }).lean();

    return (
        <div className="p-2 sm:p-4">
            <SettingsClient user={JSON.parse(JSON.stringify(currentUser))} />
        </div>
    );
}
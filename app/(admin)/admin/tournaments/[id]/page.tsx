import connectDB from "@/lib/mongodb";
import Tournament from "@/models/Tournament";
import TournamentDetailClient from "./TournamentDetailClient";
import { notFound } from "next/navigation";

// CHÚ Ý NEXT.JS 15: params là Promise
export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
    await connectDB();
    const { id } = await params;

    const tournament = await Tournament.findById(id).lean();

    // Nếu ai đó gõ sai ID trên URL, đẩy ra trang 404
    if (!tournament) {
        notFound();
    }

    return (
        <div className="p-2 sm:p-4">
            <TournamentDetailClient tournament={JSON.parse(JSON.stringify(tournament))} />
        </div>
    );
}
import connectDB from "@/lib/mongodb";
import Tournament from "@/models/Tournament";
import TournamentManagerClient from "./TournamentManagerClient";

async function getTournaments() {
    await connectDB();
    // Lấy danh sách giải đấu, giải mới nhất hiện lên trước
    const rawTournaments = await Tournament.find().sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(rawTournaments));
}

export default async function TournamentsPage() {
    const tournaments = await getTournaments();

    return (
        <div className="p-2 sm:p-4">
            <TournamentManagerClient tournaments={tournaments} />
        </div>
    );
}
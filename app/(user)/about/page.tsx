// app/(user)/about/page.tsx
import { Metadata } from "next";
import AboutContent from "./AboutContent";

async function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export const metadata: Metadata = {
    title: "Giới thiệu",
};

export default async function AboutPage() {
    await delay(3000);
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <AboutContent />
        </div>
    );
}

import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";
import PostManagerClient from "@/app/(admin)/admin/posts/PostManagerClient";

async function getPosts() {
    await connectDB();
    const rawPosts = await Post.find().sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(rawPosts));
}

export default async function PostsManagement() {
    const posts = await getPosts() as any[];

    return (
        <PostManagerClient posts={posts} />
    );
}
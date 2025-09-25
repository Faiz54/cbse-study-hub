import { getSupabaseServerClient } from "@/lib/supabaseServer";
import ClientUserCard from "@/app/profile/user-card";

export default async function ProfilePage() {
	const supabase = getSupabaseServerClient();
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) {
		return (
			<div className="space-y-2">
				<h1 className="text-2xl font-semibold">Profile</h1>
				<p className="text-sm text-black/70">Please <a className="underline" href="/auth">sign in</a> to view your profile.</p>
			</div>
		);
	}

    const { data: bookmarks } = await supabase
		.from("bookmarks")
		.select("chapter_id")
		.eq("user_id", user.id);

	const { data: progress } = await supabase
		.from("progress")
		.select("chapter_id, status").eq("user_id", user.id);

	const progressMap = new Map((progress ?? []).map((p) => [p.chapter_id, p.status]));

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-semibold">Profile</h1>
			<ClientUserCard />
			<section className="space-y-2">
				<h2 className="font-medium">Bookmarks</h2>
				<ul className="space-y-1">
					{(bookmarks ?? []).map((b) => (
						<li key={b.chapter_id} className="text-sm">Chapter ID: {b.chapter_id}</li>
					))}
					{(bookmarks ?? []).length === 0 && <li className="text-sm text-black/70">No bookmarks yet.</li>}
				</ul>
			</section>
			<section className="space-y-2">
				<h2 className="font-medium">Progress</h2>
				<ul className="space-y-1">
					{Array.from(progressMap.entries()).map(([chapterId, status]) => (
						<li key={chapterId} className="text-sm">
							{chapterId} — {status}
						</li>
					))}
					{progressMap.size === 0 && <li className="text-sm text-black/70">No progress yet.</li>}
				</ul>
			</section>
		</div>
	);
}

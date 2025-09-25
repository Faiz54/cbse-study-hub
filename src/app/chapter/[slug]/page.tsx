import Link from "next/link";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

function parseSlug(slug: string) {
	const [subjectSlug, chapterSlug] = slug.split("--").map(decodeURIComponent);
	return { subjectSlug, chapterSlug };
}

export default async function ChapterPage({ params }: { params: { slug: string } }) {
	const { subjectSlug, chapterSlug } = parseSlug(params.slug);
	const supabase = getSupabaseServerClient();
	const { data: subject } = await supabase
		.from("subjects")
		.select("id,title,slug")
		.eq("slug", subjectSlug)
		.single();
	const { data: chapter } = await supabase
		.from("chapters")
		.select("id,title,slug,objectives,key_points,important_questions,pdf_url")
		.eq("slug", chapterSlug)
		.eq("subject_id", subject?.id ?? "")
		.single();

    // Load current user's progress for this chapter (if signed in)
    const { data: authData } = await supabase.auth.getUser();
    let currentStatus: 'not_started' | 'in_progress' | 'completed' | null = null;
    if (authData.user && chapter?.id) {
        const { data: prog } = await supabase
            .from("progress")
            .select("status")
            .eq("user_id", authData.user.id)
            .eq("chapter_id", chapter.id)
            .maybeSingle();
        currentStatus = (prog?.status as any) ?? null;
    }

	return (
		<div className="space-y-6">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'Article',
						headline: chapter?.title ?? 'Chapter',
						about: subject?.title ?? 'Subject',
						url: `http://localhost:3000/chapter/${params.slug}`,
					}),
				}}
			/>
			<div className="flex items-center justify-between">
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold">{chapter?.title ?? "Chapter"}</h1>
					<p className="text-sm text-black/70">Subject: {subject?.title ?? "Subject"}</p>
				</div>
				<div className="flex items-center gap-2">
					{chapter?.pdf_url && (
						<form action="/api/download-request" method="post" className="flex items-center gap-2">
							<input type="hidden" name="chapter_id" value={chapter?.id ?? ""} />
							<input required name="name" placeholder="Name" className="h-9 px-2 rounded-md border border-black/10 bg-white text-sm" />
							<input required name="email" placeholder="Email" type="email" className="h-9 px-2 rounded-md border border-black/10 bg-white text-sm" />
							<input required name="phone" placeholder="Phone" className="h-9 px-2 rounded-md border border-black/10 bg-white text-sm" />
							<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Get PDF</button>
						</form>
					)}
                    <form action="/api/bookmarks" method="post">
						<input type="hidden" name="chapter_id" value={chapter?.id ?? ""} />
						<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm" formAction="/api/bookmarks">Bookmark</button>
					</form>
                    <form action="/api/progress" method="post" className="flex items-center gap-2">
                        <input type="hidden" name="chapter_id" value={chapter?.id ?? ""} />
                        <select name="status" defaultValue={currentStatus ?? 'not_started'} className="h-9 rounded-md border border-black/10 bg-white px-2 text-sm">
                            <option value="not_started">Not started</option>
                            <option value="in_progress">In progress</option>
                            <option value="completed">Completed</option>
                        </select>
                        <button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Save</button>
                    </form>
				</div>
			</div>

			<div className="space-y-4">
				<section>
					<h2 className="font-medium mb-2">Objectives</h2>
					<ul className="list-disc pl-5 text-sm text-black/80">
						{(chapter?.objectives ?? ["Not available"]).map((o: string, i: number) => (
							<li key={i}>{o}</li>
						))}
					</ul>
				</section>
				<section>
					<h2 className="font-medium mb-2">Key Points</h2>
					<ul className="list-disc pl-5 text-sm text-black/80">
						{(chapter?.key_points ?? ["Not available"]).map((p: string, i: number) => (
							<li key={i}>{p}</li>
						))}
					</ul>
				</section>
				<section>
					<h2 className="font-medium mb-2">Important Questions</h2>
					<ol className="list-decimal pl-5 text-sm text-black/80">
						{(chapter?.important_questions ?? ["Not available"]).map((q: string, i: number) => (
							<li key={i}>{q}</li>
						))}
					</ol>
				</section>
			</div>

			<div className="pt-6">
				<Link href={`/subject/${encodeURIComponent(subjectSlug)}`} className="text-sm text-black/70 hover:underline">
					← Back to {subject?.title ?? "Subject"}
				</Link>
				<span className="mx-1">/</span>
				<Link href="/subjects" className="text-sm text-black/70 hover:underline">
					Subjects list
				</Link>
			</div>
		</div>
	);
}

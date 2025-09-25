import Link from "next/link";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

export default async function SubjectDetailPage({ params }: { params: { id: string } }) {
	const supabase = getSupabaseServerClient();
	const { data: subject } = await supabase
		.from("subjects")
		.select("id,title,slug")
		.eq("slug", params.id)
		.single();
	const { data: chapters } = await supabase
		.from("chapters")
		.select("id,title,slug")
		.eq("subject_id", subject?.id ?? "")
		.order("title");

	return (
		<div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: subject?.title ?? 'Subject',
            url: `http://localhost:3000/subject/${params.id}`,
          }),
        }}
      />
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">{subject?.title ?? "Subject"}</h1>
				<Link href="/subjects" className="text-sm text-black/70 hover:underline">Back to Subjects</Link>
			</div>
			<ul className="space-y-2">
				{(chapters ?? []).map((ch) => (
					<li key={ch.id}>
						<a
							href={`/chapter/${encodeURIComponent(params.id)}--${encodeURIComponent(ch.slug)}`}
							target="_blank"
							className="block rounded-md border border-black/10 bg-white px-3 py-2 hover:shadow-sm"
						>
							{ch.title}
						</a>
					</li>
				))}
				{(chapters ?? []).length === 0 && (
					<li className="text-sm text-black/70">No chapters yet.</li>
				)}
			</ul>
		</div>
	);
}

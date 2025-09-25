import { getSupabaseServerClient } from "@/lib/supabaseServer";

export default async function SubjectsPage() {
	const supabase = getSupabaseServerClient();
	const { data, error } = await supabase.from("subjects").select("id,title,slug").order("title");
	const subjects = data ?? [];
	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-semibold">Subjects</h1>
			{error && <p className="text-sm text-red-600">Failed to load subjects.</p>}
			<ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
				{subjects.map((s) => (
					<li key={s.id}>
						<a
							href={`/subject/${s.slug}`}
							className="block rounded-lg border border-black/10 bg-white p-4 hover:shadow-sm"
						>
							{s.title}
						</a>
					</li>
				))}
				{subjects.length === 0 && !error && (
					<li className="text-sm text-black/70">No subjects yet.</li>
				)}
			</ul>
		</div>
	);
}

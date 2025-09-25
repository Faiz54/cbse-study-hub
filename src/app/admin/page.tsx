import { getSupabaseServiceRoleClient } from "@/lib/supabaseServiceRole";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const dynamic = "force-dynamic";

async function updateChapter(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const chapterId = formData.get("chapter_id") as string;
	const title = formData.get("title") as string;
	const objectives = (formData.get("objectives") as string)?.split("\n").filter(Boolean) ?? [];
	const key_points = (formData.get("key_points") as string)?.split("\n").filter(Boolean) ?? [];
	const important_questions = (formData.get("important_questions") as string)?.split("\n").filter(Boolean) ?? [];
	await supabase.from("chapters").update({ title, objectives, key_points, important_questions }).eq("id", chapterId);
}

async function bulkCreateChapters(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const subjectId = formData.get("subject_id") as string;
	const lines = (formData.get("lines") as string)?.split("\n").filter(Boolean) ?? [];
	const rows = lines.map((line) => ({ subject_id: subjectId, title: line.trim(), slug: line.trim().toLowerCase().replace(/\s+/g, '-') }));
	if (rows.length) await supabase.from("chapters").insert(rows);
}

async function parseContent(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const chapterId = formData.get("chapter_id") as string;
	const raw = (formData.get("raw") as string) ?? "";
    const title = (formData.get("title") as string) ?? "";

	function extractSection(label: string): string[] {
		const regex = new RegExp(`${label}:?[\\s\\S]*?(?=\n\n|\n[A-Z][^\n]*:|$)`, 'i');
		const match = raw.match(regex);
		if (!match) return [];
		const body = match[0].replace(new RegExp(`^${label}:?`, 'i'), '').trim();
		return body
			.split(/\n+/)
			.map((l) => l.replace(/^[-*\d\.\)\s]+/, '').trim())
			.filter(Boolean);
	}

	const objectives = extractSection('Objectives');
	const key_points = extractSection('Key points|Keypoints');
	const important_questions = extractSection('Important questions|Questions');

	await supabase
		.from('chapters')
		.update({ title: title || undefined, objectives, key_points, important_questions })
		.eq('id', chapterId);
}

async function generatePdf(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const chapterId = formData.get("chapter_id") as string;
	const { data: chapter } = await supabase
		.from('chapters')
		.select('title, objectives, key_points, important_questions')
		.eq('id', chapterId)
		.single();

	if (!chapter) return;

	const pdfDoc = await PDFDocument.create();
	const page = pdfDoc.addPage([595.28, 841.89]); // A4
	const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
	let y = 800;
	const left = 50;
	const lineHeight = 16;

	function drawText(text: string, size = 12, color = rgb(0, 0, 0)) {
		page.drawText(text, { x: left, y, size, font, color });
		y -= lineHeight;
	}

	// Title
	drawText(chapter.title ?? 'Chapter', 18);
	y -= 8;

	drawText('Objectives', 14);
	(chapter.objectives ?? []).forEach((o: string) => drawText(`• ${o}`));
	y -= 8;

	drawText('Key Points', 14);
	(chapter.key_points ?? []).forEach((k: string) => drawText(`• ${k}`));
	y -= 8;

	drawText('Important Questions', 14);
	(chapter.important_questions ?? []).forEach((q: string) => drawText(`• ${q}`));

	const bytes = await pdfDoc.save();
	const path = `${chapterId}/generated_${Date.now()}.pdf`;
	await supabase.storage.from('chapters').upload(path, bytes, { contentType: 'application/pdf', upsert: true });
	const { data: pub } = supabase.storage.from('chapters').getPublicUrl(path);
	await supabase.from('chapters').update({ pdf_url: pub?.publicUrl }).eq('id', chapterId);
}

async function createSubject(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const title = (formData.get("title") as string)?.trim();
	let slug = (formData.get("slug") as string)?.trim();
	if (!title) return;
	if (!slug) slug = title.toLowerCase().replace(/\s+/g, '-');
	await supabase.from('subjects').insert({ title, slug });
}

async function updateChapterInline(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const chapterId = formData.get("chapter_id") as string;
	const title = (formData.get("title") as string) ?? '';
	const objectives = ((formData.get("objectives") as string) ?? '')
		.split("\n").map((s) => s.trim()).filter(Boolean);
	const key_points = ((formData.get("key_points") as string) ?? '')
		.split("\n").map((s) => s.trim()).filter(Boolean);
	const important_questions = ((formData.get("important_questions") as string) ?? '')
		.split("\n").map((s) => s.trim()).filter(Boolean);
	await supabase
		.from('chapters')
		.update({ title, objectives, key_points, important_questions })
		.eq('id', chapterId);
}

async function createChapter(formData: FormData) {
	"use server";
	const supabase = getSupabaseServiceRoleClient();
	const subjectId = (formData.get("subject_id") as string)?.trim();
	const title = (formData.get("title") as string)?.trim();
	let slug = (formData.get("slug") as string)?.trim();
	if (!subjectId || !title) return;
	if (!slug) slug = title.toLowerCase().replace(/\s+/g, '-');
	await supabase.from('chapters').insert({ subject_id: subjectId, title, slug });
}

export default async function AdminPage({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
    const auth = getSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    const allowed = process.env.ADMIN_EMAIL;
    if (!user || (allowed && user.email !== allowed)) {
        return (
            <div className="space-y-2">
                <h1 className="text-2xl font-semibold">Admin</h1>
                <p className="text-sm text-black/70">Access denied. Please <a className="underline" href="/auth">sign in</a> with an authorized account.</p>
            </div>
        );
    }
    const supabase = getSupabaseServiceRoleClient();
    const chapterIdParam = (searchParams?.chapter_id ?? "") as string;
    const subjectIdParam = (searchParams?.subject_id ?? "") as string;
    const { data: subjects } = await supabase
        .from('subjects')
        .select('id,title,slug')
        .order('title');
    let loadedChapter: any = null;
    if (chapterIdParam) {
        const { data } = await supabase
            .from('chapters')
            .select('id,title,objectives,key_points,important_questions')
            .eq('id', chapterIdParam)
            .maybeSingle();
        loadedChapter = data ?? null;
    }
    let subjectChapters: any[] = [];
    if (subjectIdParam) {
        const { data } = await supabase
            .from('chapters')
            .select('id,title,slug,objectives,key_points,important_questions')
            .eq('subject_id', subjectIdParam)
            .order('title');
        subjectChapters = data ?? [];
    }
    return (
		<div className="space-y-8">
			<h1 className="text-2xl font-semibold">Admin Panel</h1>

			<section className="space-y-2">
				<h2 className="font-medium">Subjects</h2>
				<form method="get" className="flex flex-col sm:flex-row gap-2">
					<select name="subject_id" defaultValue={subjectIdParam} className="h-9 px-2 rounded border border-black/10">
						<option value="">Select subject…</option>
						{(subjects ?? []).map((s) => (
							<option key={s.id} value={s.id}>{s.title}</option>
						))}
					</select>
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Load</button>
				</form>
				<div className="rounded-md border border-black/10 bg-white p-3">
					<div className="text-sm font-medium mb-2">Create Subject</div>
					<form action={createSubject} className="flex flex-col sm:flex-row gap-2">
						<input name="title" placeholder="Title" className="flex-1 h-9 px-2 rounded border border-black/10" />
						<input name="slug" placeholder="Slug (optional)" className="flex-1 h-9 px-2 rounded border border-black/10" />
						<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Create</button>
					</form>
				</div>
			</section>

			<section className="space-y-2">
				<h2 className="font-medium">Edit or Create Chapter in Subject</h2>
				{subjectIdParam ? (
					<div className="space-y-4">
						<form method="get" className="flex flex-col sm:flex-row gap-2 items-start">
							<input type="hidden" name="subject_id" value={subjectIdParam} />
							<select name="chapter_id" defaultValue={chapterIdParam} className="h-9 px-2 rounded border border-black/10">
								<option value="">Select chapter…</option>
								{subjectChapters.map((c) => (
									<option key={c.id} value={c.id}>{c.title}</option>
								))}
							</select>
							<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Load Chapter</button>
						</form>

						<div className="grid gap-4 md:grid-cols-2">
							<div className="space-y-2">
								<div className="text-sm font-medium">Edit Selected Chapter</div>
								<form action={parseContent} className="space-y-2">
									<input name="chapter_id" placeholder="Chapter ID" defaultValue={loadedChapter?.id ?? ''} className="w-full h-9 px-2 rounded border border-black/10" />
									<input name="title" placeholder="Title" defaultValue={loadedChapter?.title ?? ''} className="w-full h-9 px-2 rounded border border-black/10" />
									<textarea name="raw" defaultValue={loadedChapter ? `Objectives:\n${(loadedChapter.objectives ?? []).map((o: string) => `- ${o}`).join("\n")}\n\nKey points:\n${(loadedChapter.key_points ?? []).map((p: string) => `- ${p}`).join("\n")}\n\nImportant questions:\n${(loadedChapter.important_questions ?? []).map((q: string) => `- ${q}`).join("\n")}` : ''} placeholder={`Paste content with headings like:\nObjectives:\n- ...\nKey points:\n- ...\nImportant questions:\n- ...`} className="w-full h-48 p-2 rounded border border-black/10" />
									<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Save</button>
								</form>
							</div>
							<div className="space-y-2">
								<div className="text-sm font-medium">Create Chapter</div>
								<form action={createChapter} className="space-y-2">
									<input name="subject_id" value={subjectIdParam} className="hidden" readOnly />
									<input name="title" placeholder="Title" className="w-full h-9 px-2 rounded border border-black/10" />
									<input name="slug" placeholder="Slug (optional)" className="w-full h-9 px-2 rounded border border-black/10" />
									<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Create</button>
								</form>
							</div>
						</div>
					</div>
				) : (
					<p className="text-sm text-black/70">Select a subject above to edit or create chapters.</p>
				)}
			</section>

			<section className="space-y-2">
				<h2 className="font-medium">Edit Chapter (single textbox)</h2>
				<form action={parseContent} className="space-y-2">
					<input name="chapter_id" placeholder="Chapter ID" defaultValue={loadedChapter?.id ?? ''} className="w-full h-9 px-2 rounded border border-black/10" />
					<input name="title" placeholder="Title" defaultValue={loadedChapter?.title ?? ''} className="w-full h-9 px-2 rounded border border-black/10" />
					<textarea name="raw" defaultValue={loadedChapter ? `Objectives:\n${(loadedChapter.objectives ?? []).map((o: string) => `- ${o}`).join("\n")}\n\nKey points:\n${(loadedChapter.key_points ?? []).map((p: string) => `- ${p}`).join("\n")}\n\nImportant questions:\n${(loadedChapter.important_questions ?? []).map((q: string) => `- ${q}`).join("\n")}` : ''} placeholder={`Paste content with headings like:\nObjectives:\n- ...\nKey points:\n- ...\nImportant questions:\n- ...`} className="w-full h-48 p-2 rounded border border-black/10" />
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Save</button>
				</form>
			</section>

			<section className="space-y-2">
				<h2 className="font-medium">Bulk Create Chapters</h2>
				<form action={bulkCreateChapters} className="space-y-2">
					<input name="subject_id" placeholder="Subject ID" className="w-full h-9 px-2 rounded border border-black/10" />
					<textarea name="lines" placeholder={`Enter chapter titles, one per line`} className="w-full h-40 p-2 rounded border border-black/10" />
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Create</button>
				</form>
			</section>

			<section className="space-y-2">
				<h2 className="font-medium">Parse Pasted Content → Chapter Fields</h2>
				<form action={parseContent} className="space-y-2">
					<input name="chapter_id" placeholder="Chapter ID" className="w-full h-9 px-2 rounded border border-black/10" />
					<textarea name="raw" placeholder={`Paste content with headings like:\nObjectives:\n- ...\nKey points:\n- ...\nImportant questions:\n- ...`} className="w-full h-48 p-2 rounded border border-black/10" />
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Parse & Save</button>
				</form>
			</section>

			<section className="space-y-2">
				<h2 className="font-medium">PDF Upload</h2>
				<form action="/api/admin/upload" method="post" encType="multipart/form-data" className="space-y-2">
					<input name="chapter_id" placeholder="Chapter ID" className="w-full h-9 px-2 rounded border border-black/10" />
					<input type="file" name="file" accept="application/pdf" className="block" />
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Upload</button>
				</form>
				<form action={generatePdf} className="space-y-2">
					<input name="chapter_id" placeholder="Chapter ID" className="w-full h-9 px-2 rounded border border-black/10" />
					<button className="h-9 px-3 rounded-md border border-black/10 bg-white text-sm">Generate PDF from Fields</button>
				</form>
			</section>
		</div>
	);
}

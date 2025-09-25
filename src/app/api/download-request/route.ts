import { NextResponse } from "next/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabaseServiceRole";

export async function POST(req: Request) {
	const form = await req.formData();
	const name = (form.get("name") as string) ?? "";
	const email = (form.get("email") as string) ?? "";
	const phone = (form.get("phone") as string) ?? "";
	const chapterId = (form.get("chapter_id") as string) ?? "";
	if (!name || !email || !phone || !chapterId) {
		return NextResponse.json({ error: "Missing fields" }, { status: 400 });
	}
	const supabase = getSupabaseServiceRoleClient();
	await supabase.from("download_requests").insert({ name, email, phone, chapter_id: chapterId });
	const { data: chapter } = await supabase
		.from("chapters")
		.select("pdf_url")
		.eq("id", chapterId)
		.single();
	if (!chapter?.pdf_url) return NextResponse.json({ error: "PDF not available" }, { status: 404 });
	return NextResponse.redirect(chapter.pdf_url);
}

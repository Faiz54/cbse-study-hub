import { NextResponse } from "next/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabaseServiceRole";

export async function POST(req: Request) {
	try {
		const form = await req.formData();
		const chapterId = form.get("chapter_id") as string;
		const file = form.get("file") as File | null;
		if (!chapterId || !file) {
			return NextResponse.json({ error: "Missing chapter_id or file" }, { status: 400 });
		}

		const supabase = getSupabaseServiceRoleClient();

		const arrayBuffer = await file.arrayBuffer();
		const bytes = new Uint8Array(arrayBuffer);
		const path = `${chapterId}/${Date.now()}_${file.name}`;

		const { error: uploadError } = await supabase.storage.from("chapters").upload(path, bytes, {
			contentType: file.type || "application/pdf",
			upsert: true,
		});
		if (uploadError) {
			return NextResponse.json({ error: uploadError.message }, { status: 400 });
		}

		const { data: pub } = supabase.storage.from("chapters").getPublicUrl(path);
		const publicUrl = pub?.publicUrl;

		await supabase.from("chapters").update({ pdf_url: publicUrl }).eq("id", chapterId);

		return NextResponse.json({ ok: true, url: publicUrl });
	} catch (e: any) {
		return NextResponse.json({ error: e?.message ?? "Upload failed" }, { status: 500 });
	}
}

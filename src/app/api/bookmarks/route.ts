import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

export async function POST(req: Request) {
	const supabase = getSupabaseServerClient();
	const body = await req.json();
	const { chapter_id } = body as { chapter_id: string };
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	const { error } = await supabase.from("bookmarks").upsert({ user_id: user.id, chapter_id });
	if (error) return NextResponse.json({ error: error.message }, { status: 400 });
	return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
	const supabase = getSupabaseServerClient();
	const { searchParams } = new URL(req.url);
	const chapter_id = searchParams.get("chapter_id");
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	const { error } = await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("chapter_id", chapter_id);
	if (error) return NextResponse.json({ error: error.message }, { status: 400 });
	return NextResponse.json({ ok: true });
}

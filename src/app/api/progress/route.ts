import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

export async function POST(req: Request) {
	const supabase = getSupabaseServerClient();
	const body = await req.json();
	const { chapter_id, status } = body as { chapter_id: string, status: 'not_started' | 'in_progress' | 'completed' };
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	const { error } = await supabase.from("progress").upsert({ user_id: user.id, chapter_id, status, updated_at: new Date().toISOString() });
	if (error) return NextResponse.json({ error: error.message }, { status: 400 });
	return NextResponse.json({ ok: true });
}

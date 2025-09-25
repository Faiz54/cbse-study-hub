"use client";

import Link from "next/link";
import { useState } from "react";

export default function MobileNav() {
	const [open, setOpen] = useState(false);
	const [openMenu, setOpenMenu] = useState<string | null>(null);
	return (
		<div className="sm:hidden">
			<button onClick={() => setOpen((v) => !v)} className="h-9 px-3 rounded-md text-sm border border-black/10 bg-white">Menu</button>
			{open && (
				<div className="mt-2 rounded-md border border-black/10 bg-white p-2 space-y-1">
					<form action="/search" className="w-full">
						<input name="q" placeholder="Search..." className="h-9 w-full rounded-md border border-black/10 bg-white px-3 text-sm" />
					</form>
					<div>
						<button onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')} className="w-full text-left h-9 px-3 rounded-md text-sm hover:bg-black/5">Resources</button>
						{openMenu === 'resources' && (
							<div className="pl-2 py-1 space-y-1">
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/resources/rd-sharma">R.D. Sharma Solutions</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/resources/ts-grewal">T.S. Grewal Solutions</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/resources/ncert">NCERT/Textbook Solutions</Link>
							</div>
						)}
					</div>
					<div>
						<button onClick={() => setOpenMenu(openMenu === 'exams' ? null : 'exams')} className="w-full text-left h-9 px-3 rounded-md text-sm hover:bg-black/5">Exams</button>
						{openMenu === 'exams' && (
							<div className="pl-2 py-1 space-y-1">
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/exams/sample-papers">CBSE Sample Papers</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/exams/pyqs">Previous Year Questions (PYQs)</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/exams/marking-schemes">Marking Schemes</Link>
							</div>
						)}
					</div>
					<div>
						<button onClick={() => setOpenMenu(openMenu === 'extras' ? null : 'extras')} className="w-full text-left h-9 px-3 rounded-md text-sm hover:bg_black/5">Extras</button>
						{openMenu === 'extras' && (
							<div className="pl-2 py-1 space-y-1">
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/extras/notes">Notes</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/extras/formula-sheets">Formula Sheets</Link>
								<Link className="block px-3 py-2 hover:bg-black/5 rounded" href="/extras/resources">Extra Resources</Link>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

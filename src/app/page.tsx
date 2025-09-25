export default function Home() {
  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'CBSE Study Hub',
            url: 'http://localhost:3000',
          }),
        }}
      />
      <h1 className="text-2xl font-semibold tracking-tight">Welcome to CBSE Study Hub</h1>
      <p className="text-black/70 text-sm">Browse CBSE subjects and chapters with clean, minimal navigation.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <a href="/subjects" className="rounded-lg border border-black/10 bg-white p-4 hover:shadow-sm transition">
          <div className="font-medium">View All Subjects</div>
          <div className="text-sm text-black/70">Open the subjects directory</div>
        </a>
      </div>
    </div>
  );
}

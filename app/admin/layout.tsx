import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Administration</h2>
        <nav className="flex flex-col gap-1">
          <Link href="/admin" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 text-slate-700 hover:text-slate-900">
            Overview
          </Link>
          <Link href="/admin/agents" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 text-slate-700 hover:text-slate-900">
            AI Agents
          </Link>
          <Link href="#" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 text-slate-700 hover:text-slate-900 opacity-50 cursor-not-allowed">
            System Settings (WIP)
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}

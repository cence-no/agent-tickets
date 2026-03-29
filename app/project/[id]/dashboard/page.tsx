import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createTicket } from "@/app/actions";
import { KanbanBoard } from "@/components/KanbanBoard";
import { SubmitButton } from "@/components/SubmitButton";

export const dynamic = 'force-dynamic';

const PRIORITY_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 } as const;

const priorityBar: Record<string, string> = {
  CRITICAL: 'bg-red-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-blue-400',
  LOW: 'bg-gray-300',
};

const typeBadge: Record<string, string> = {
  BUG: 'bg-red-50 text-red-700 border-red-100',
  STORY: 'bg-green-50 text-green-700 border-green-100',
  EPIC: 'bg-purple-50 text-purple-700 border-purple-100',
  TASK: 'bg-gray-50 text-gray-600 border-gray-100',
};

const statusPill: Record<string, string> = {
  OPEN: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  DONE: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-200 text-gray-500',
};

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = parseInt(id);
  if (isNaN(projectId)) notFound();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      tickets: {
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        include: {
          _count: { select: { children: true, comments: true } },
        },
      },
    },
  });

  if (!project) notFound();

  const epics = project.tickets.filter((t: any) => t.type === 'EPIC');

  // Fetch epic child counts for progress bars
  const epicIds = epics.map((e: any) => e.id);
  const epicChildren = await prisma.ticket.groupBy({
    by: ['parentId', 'status'],
    where: { parentId: { in: epicIds } },
    _count: { id: true },
  });

  type EpicProgress = { total: number; done: number };
  const epicProgress: Record<number, EpicProgress> = {};
  for (const row of epicChildren) {
    if (!row.parentId) continue;
    if (!epicProgress[row.parentId]) epicProgress[row.parentId] = { total: 0, done: 0 };
    epicProgress[row.parentId].total += row._count.id;
    if (row.status === 'DONE' || row.status === 'CLOSED') {
      epicProgress[row.parentId].done += row._count.id;
    }
  }

  // Kanban columns — exclude EPICs from board
  const boardTickets = project.tickets.filter((t: any) => t.type !== 'EPIC');
  const columns: Record<string, any> = {
    OPEN: boardTickets.filter((t: any) => t.status === 'OPEN').sort(
      (a: any, b: any) => PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] - PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER]
    ),
    IN_PROGRESS: boardTickets.filter((t: any) => t.status === 'IN_PROGRESS'),
    DONE: boardTickets.filter((t: any) => t.status === 'DONE' || t.status === 'CLOSED'),
  };

  const columnConfig = [
    { key: 'OPEN', label: 'Open', accent: 'border-gray-300', header: 'bg-gray-50' },
    { key: 'IN_PROGRESS', label: 'In Progress', accent: 'border-yellow-300', header: 'bg-yellow-50' },
    { key: 'DONE', label: 'Done', accent: 'border-green-300', header: 'bg-green-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-900 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href={`/project/${project.id}`} className="text-gray-500 hover:text-gray-700 text-sm font-medium">&larr; Project Landing</Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              {project.name}
              <span className="ml-2 text-base text-gray-400 font-normal font-mono">{project.key}</span>
            </h1>
            {project.description && <p className="text-gray-500 text-sm mt-0.5">{project.description}</p>}
          </div>
          {/* Quick stats */}
          <div className="hidden md:flex items-center gap-4 text-sm">
            {Object.entries(columns).map(([status, items]) => (
              <div key={status} className="text-center">
                <div className="font-semibold text-gray-900">{items.length}</div>
                <div className="text-xs text-gray-500">{status === 'IN_PROGRESS' ? 'In Progress' : status.charAt(0) + status.slice(1).toLowerCase()}</div>
              </div>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Kanban Board (3 columns wide) */}
          <KanbanBoard initialColumns={columns} columnConfig={columnConfig} />

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Create Ticket */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-sm font-semibold mb-3 text-gray-700 uppercase tracking-wide">Add Ticket</h2>
              <form action={createTicket} className="space-y-3">
                <input type="hidden" name="projectId" value={project.id} />
                <input
                  name="title"
                  type="text"
                  required
                  className="w-full rounded-lg border-gray-300 shadow-sm border p-2.5 text-sm focus:ring-2 focus:ring-blue-500"
                  placeholder="Title"
                />
                <textarea
                  name="description"
                  className="w-full rounded-lg border-gray-300 shadow-sm border p-2.5 text-sm focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Description (optional)"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select name="type" className="rounded-lg border-gray-300 shadow-sm border p-2 text-sm bg-white">
                    <option value="STORY">Story</option>
                    <option value="TASK">Task</option>
                    <option value="BUG">Bug</option>
                    <option value="EPIC">Epic</option>
                  </select>
                  <select name="priority" className="rounded-lg border-gray-300 shadow-sm border p-2 text-sm bg-white">
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <SubmitButton
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                  loadingText="Creating..."
                >
                  Create Ticket
                </SubmitButton>
              </form>
            </div>

            {/* Epics Panel */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-sm font-semibold mb-3 text-gray-700 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-4 bg-purple-500 rounded-full inline-block"></span>
                Epics ({epics.length})
              </h2>
              <div className="space-y-3">
                {epics.map((epic: any) => {
                  const prog = epicProgress[epic.id] ?? { total: 0, done: 0 };
                  const pct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;
                  return (
                    <Link href={`/ticket/${epic.id}`} key={epic.id} className="block group">
                      <div className="border border-gray-100 rounded-lg p-3 hover:border-purple-200 hover:bg-purple-50/30 transition">
                        <div className="flex justify-between items-start mb-1.5">
                          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-purple-700 leading-snug line-clamp-2 flex-1 mr-2">
                            {epic.title}
                          </h3>
                          <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${statusPill[epic.status] ?? 'bg-gray-100 text-gray-600'}`}>
                            {epic.status}
                          </span>
                        </div>
                        {prog.total > 0 && (
                          <div>
                            <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                              <span>{prog.done}/{prog.total} done</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-purple-500 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                        {prog.total === 0 && (
                          <span className="text-[10px] text-gray-400">No children yet</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
                {epics.length === 0 && (
                  <p className="text-xs text-gray-500 text-center py-3">No Epics defined. Create one to organise work.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

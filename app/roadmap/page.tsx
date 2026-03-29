import { prisma } from '../../lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'OPEN': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'DONE': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const RoadmapPage = async ({ searchParams }: { searchParams: Promise<{ project?: string }> }) => {
  const { project } = await searchParams;
  const projectId = project ? parseInt(project) : undefined;

  const projects = await prisma.project.findMany({
    orderBy: { name: 'asc' },
  });

  const epics = await prisma.ticket.findMany({
    where: { 
      type: 'EPIC',
      ...(projectId ? { projectId } : {})
    },
    include: {
      project: { select: { id: true, key: true, name: true } },
      children: {
        select: { status: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const enriched = epics.map((epic: any) => {
    const total = epic.children.length;
    const done = epic.children.filter((c: any) => c.status === 'DONE' || c.status === 'CLOSED').length;
    const inProgress = epic.children.filter((c: any) => c.status === 'IN_PROGRESS').length;
    return { ...epic, total, done, inProgress, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  });

  const columns: { [key: string]: typeof enriched } = {
    OPEN: enriched.filter((e: any) => e.status === 'OPEN'),
    IN_PROGRESS: enriched.filter((e: any) => e.status === 'IN_PROGRESS'),
    DONE: enriched.filter((e: any) => e.status === 'DONE'),
  };

  const columnConfig = [
    { key: 'OPEN', label: 'Planned', bg: 'bg-gray-50 border-gray-200', headerLine: 'bg-gray-400' },
    { key: 'IN_PROGRESS', label: 'In Progress', bg: 'bg-yellow-50 border-yellow-100', headerLine: 'bg-yellow-400' },
    { key: 'DONE', label: 'Completed', bg: 'bg-green-50 border-green-100', headerLine: 'bg-green-400' },
  ];

  const totalEpics = enriched.length;
  const doneEpics = enriched.filter((e: any) => e.status === 'DONE').length;

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-1">Roadmap</h1>
              <p className="text-gray-500">High-level Epic progress across {projectId ? 'the selected project' : 'all projects'}.</p>
            </div>
            
            {/* Project Filter */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 font-medium whitespace-nowrap">Filter:</span>
              <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg">
                <Link 
                  href="/roadmap" 
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${!projectId ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  All
                </Link>
                {projects.map((p: { id: number; name: string; key: string }) => (
                  <Link 
                    key={p.id}
                    href={`/roadmap?project=${p.id}`}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${projectId === p.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    {p.key}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Global progress */}
          {totalEpics > 0 && (
            <div className="mt-6 flex items-center gap-4 max-w-sm">
              <div className="flex-1">
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${Math.round((doneEpics / totalEpics) * 100)}%` }}
                  />
                </div>
              </div>
              <span className="text-sm text-gray-600 font-medium shrink-0">{doneEpics}/{totalEpics} epics done</span>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columnConfig.map(({ key, label, bg, headerLine }) => (
            <div key={key} className={`rounded-xl p-4 ${bg} border`}>
              <h2 className="text-base font-bold text-gray-700 mb-4 flex items-center gap-2">
                <span className={`w-1 h-4 rounded-full ${headerLine} inline-block`}></span>
                {label}
                <span className="bg-white px-2 py-0.5 rounded-full text-xs text-gray-500 border border-gray-200 shadow-sm ml-auto">
                  {columns[key].length}
                </span>
              </h2>
              <div className="space-y-4">
                {columns[key].length > 0 ? (
                  columns[key].map((epic: any) => (
                    <Link href={`/ticket/${epic.id}`} key={epic.id} className="block group">
                      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-200 transition">
                        {/* Project tag */}
                        {epic.project && (
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{epic.project.key}</span>
                        )}
                        <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors mt-1 mb-2 leading-snug line-clamp-2">
                          {epic.title}
                        </h3>
                        {epic.description && (
                          <p className="text-xs text-gray-500 mb-3 line-clamp-2">{epic.description}</p>
                        )}

                        {/* Progress bar */}
                        {epic.total > 0 ? (
                          <div className="mb-3">
                            <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                              <span>{epic.done}/{epic.total} done {epic.inProgress > 0 && `· ${epic.inProgress} in progress`}</span>
                              <span className="font-semibold">{epic.pct}%</span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full transition-all"
                                style={{ width: `${epic.pct}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-gray-400 mb-3 italic">No children yet</p>
                        )}

                        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                          <span className="text-xs text-gray-500">{epic.total} items</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide ${getStatusColor(epic.status)}`}>
                            {epic.status}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
                    No epics in this stage
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;
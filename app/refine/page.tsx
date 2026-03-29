import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { addReflection, deleteReflection, promoteReflection } from "../actions";

export const dynamic = 'force-dynamic';

const REFINEMENT_STAGES = [
  { key: "RAW_IDEA",    label: "Raw Idea",    color: "bg-gray-100 text-gray-600",   border: "border-gray-200",   dot: "bg-gray-400" },
  { key: "EXPLORING",  label: "Exploring",   color: "bg-purple-50 text-purple-700", border: "border-purple-200", dot: "bg-purple-400" },
  { key: "SHAPED",     label: "Shaped",      color: "bg-blue-50 text-blue-700",     border: "border-blue-200",   dot: "bg-blue-400" },
  { key: "AGENT_READY",label: "Agent Ready", color: "bg-green-50 text-green-700",   border: "border-green-200",  dot: "bg-green-500" },
  { key: "CLAIMED",    label: "Claimed",     color: "bg-yellow-50 text-yellow-700", border: "border-yellow-200", dot: "bg-yellow-400" },
  { key: "DONE",       label: "Done",        color: "bg-emerald-50 text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
];

const PRIORITY_BADGE: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700",
  HIGH:     "bg-orange-100 text-orange-700",
  MEDIUM:   "bg-blue-100 text-blue-700",
  LOW:      "bg-gray-100 text-gray-500",
};

export default async function RefinePage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId: projectIdStr } = await searchParams;
  const projectId = projectIdStr ? parseInt(projectIdStr) : undefined;

  const [projects, tickets, reflections, lastSession] = await Promise.all([
    prisma.project.findMany({ orderBy: { name: "asc" } }),
    prisma.ticket.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        type: { in: ["EPIC", "STORY", "TASK", "BUG", "IDEA"] },
      },
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
      include: {
        project: { select: { id: true, key: true, name: true } },
        labels: true,
        reflections: { orderBy: { createdAt: "desc" }, take: 1 },
        _count: { select: { reflections: true } },
      },
    }),
    prisma.reflection.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ticketId: null, // unlinked reflections — rough ideas not yet in a ticket
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        project: { select: { id: true, key: true, name: true } },
      },
    }),
    prisma.session.findFirst({
      where: projectId ? { projectId } : {},
      orderBy: { startedAt: "desc" },
    }),
  ]);

  const byStage = REFINEMENT_STAGES.reduce((acc, s) => {
    acc[s.key] = tickets.filter((t: any) => t.refinementStatus === s.key);
    return acc;
  }, {} as Record<string, typeof tickets>);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans text-gray-900">
      <div className="max-w-screen-2xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/" className="text-gray-400 hover:text-gray-600 text-sm">← Projects</Link>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Refinement Board</h1>
            <div className="flex items-center gap-3 mt-0.5">
              <p className="text-gray-500 text-sm">
                The BA thinking surface — raw ideas mature into agent-ready tickets.
              </p>
              <Link href="/refine/process" className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded hover:bg-indigo-100 transition-colors">
                Learn the Process →
              </Link>
            </div>
          </div>
          {/* Project filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/refine"
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${!projectId ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}
            >
              All projects
            </Link>
            {projects.map((p: any) => (
              <Link
                key={p.id}
                href={`/refine?projectId=${p.id}`}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${projectId === p.id ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}
              >
                {p.key}
              </Link>
            ))}
          </div>
        </div>

        {/* Last session banner */}
        {lastSession?.summary && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
            <span className="text-amber-500 text-lg">💬</span>
            <div>
              <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-0.5">
                Last session • {new Date(lastSession.startedAt).toLocaleDateString()}
              </div>
              <p className="text-sm text-amber-900 whitespace-pre-line">{lastSession.summary}</p>
            </div>
          </div>
        )}

        {/* Refinement pipeline board */}
        <div className="flex gap-4 overflow-x-auto pb-4 mb-10">
          {REFINEMENT_STAGES.map((stage) => {
            const stageTickets = byStage[stage.key] ?? [];
            return (
              <div key={stage.key} className="flex-none w-72">
                <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-lg border ${stage.border} ${stage.color}`}>
                  <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                  <span className="text-xs font-bold uppercase tracking-wider">{stage.label}</span>
                  <span className="ml-auto text-xs font-semibold opacity-70">{stageTickets.length}</span>
                </div>
                <div className="flex flex-col gap-2">
                  {stageTickets.map((ticket: any) => (
                    <Link
                      key={ticket.id}
                      href={`/ticket/${ticket.id}`}
                      className="block bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md hover:border-blue-200 transition group"
                    >
                      {/* Type + priority */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          {ticket.type}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${PRIORITY_BADGE[ticket.priority] ?? ""}`}>
                          {ticket.priority}
                        </span>
                        {ticket.project && (
                          <span className="ml-auto text-[10px] text-gray-400 font-mono">{ticket.project.key}</span>
                        )}
                      </div>

                      {/* Title */}
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 leading-snug mb-2">
                        {ticket.title}
                      </p>

                      {/* Acceptance criteria badge */}
                      {ticket.acceptanceCriteria ? (
                        <span className="text-[10px] text-green-700 bg-green-50 border border-green-200 rounded px-1.5 py-0.5 font-medium">
                          ✓ Criteria defined
                        </span>
                      ) : stage.key === "AGENT_READY" || stage.key === "SHAPED" ? (
                        <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 font-medium">
                          ⚠ No criteria
                        </span>
                      ) : null}

                      {/* Labels */}
                      {ticket.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {ticket.labels.map((l: any) => (
                            <span key={l.id} className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-2 py-0.5">
                              {l.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Reflections count */}
                      {ticket._count.reflections > 0 && (
                        <div className="mt-2 text-[10px] text-gray-400">
                          💭 {ticket._count.reflections} reflection{ticket._count.reflections !== 1 ? "s" : ""}
                        </div>
                      )}

                      {/* Claimed by */}
                      {ticket.claimedBy && (
                        <div className="mt-1 text-[10px] text-yellow-700 font-medium">
                          🤖 {ticket.claimedBy}
                        </div>
                      )}
                    </Link>
                  ))}

                  {stageTickets.length === 0 && (
                    <div className="text-xs text-gray-400 italic px-2 py-4 text-center border border-dashed border-gray-200 rounded-lg">
                      No tickets
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Unlinked Reflections — the scratch pad */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-bold">💭 Analyst Scratch Pad</h2>
            <span className="text-xs text-gray-400">Reflections not yet linked to a ticket</span>
            <span className="ml-auto text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{reflections.length}</span>
          </div>

          <form action={addReflection} className="mb-6 relative">
            {projectId && <input type="hidden" name="projectId" value={projectId} />}
            <textarea 
              name="content" 
              placeholder="Jot down a quick thought, observation, or idea..." 
              className="w-full rounded-xl border border-gray-200 p-4 focus:ring-2 focus:ring-amber-500 resize-none bg-white shadow-sm"
              rows={2}
            />
            <button className="absolute bottom-3 right-3 bg-amber-500 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-amber-600">
              Save Note
            </button>
          </form>

          {reflections.length === 0 ? (
            <div className="text-sm text-gray-400 italic py-6 text-center border border-dashed border-gray-200 rounded-xl">
              No unlinked reflections. Use the form above or the <code>add_reflection</code> MCP tool to write analyst notes.
            </div>
          ) : (
            <div className="columns-1 md:columns-2 xl:columns-3 gap-4 space-y-4">
              {reflections.map((r: any) => (
                <div key={r.id} className="break-inside-avoid bg-amber-50/50 border border-amber-200/60 rounded-xl p-4 shadow-sm hover:shadow transition group">
                  <div className="flex items-center gap-2 mb-2 text-[11px] text-gray-400">
                    <span className="font-semibold text-gray-600">{r.author}</span>
                    {r.project && (
                      <span className="bg-white border border-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-mono">{r.project.key}</span>
                    )}
                    <span className="ml-auto">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>

                  <p className="text-sm text-amber-900 whitespace-pre-line leading-relaxed mb-3">{r.content}</p>

                  {r.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {r.tags.map((tag: any) => (
                        <span key={tag} className="text-[10px] bg-white border border-amber-100 text-amber-700 rounded-full px-2 py-0.5">                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <form action={promoteReflection}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="text-xs bg-white text-amber-600 border border-amber-200 px-2 py-1 rounded hover:bg-amber-100 transition" title="Promote to IDEA ticket">
                        Promote to Idea
                      </button>
                    </form>
                    <form action={deleteReflection}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="text-xs bg-white text-red-500 border border-red-200 px-2 py-1 rounded hover:bg-red-50 transition" title="Delete note">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
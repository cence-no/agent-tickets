import { prisma } from "@/lib/prisma";
import { addComment, updateStatus, updateRefinementStatus, createTicket } from "@/app/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MarkdownViewer } from "@/components/MarkdownViewer";
import { SubmitButton } from "@/components/SubmitButton";
import { RefinementChat } from "@/components/RefinementChat";

export const dynamic = 'force-dynamic';

const statusPill: Record<string, string> = {
  OPEN: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  DONE: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-200 text-gray-500',
};

const refinementPill: Record<string, string> = {
  RAW_IDEA: 'bg-slate-100 text-slate-600 border-slate-200',
  EXPLORING: 'bg-blue-100 text-blue-700 border-blue-200',
  SHAPED: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  AGENT_READY: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
  CLAIMED: 'bg-amber-100 text-amber-800 border-amber-300',
  DONE: 'bg-gray-100 text-gray-400 border-gray-200',
};

const typeBadge: Record<string, string> = {
  EPIC: 'bg-purple-50 text-purple-700 border-purple-100',
  BUG: 'bg-red-50 text-red-700 border-red-100',
  STORY: 'bg-blue-50 text-blue-700 border-blue-100',
  TASK: 'bg-gray-50 text-gray-600 border-gray-100',
};

// Define workflow order for quick-advance
const REFINEMENT_WORKFLOW_ORDER = ['RAW_IDEA', 'EXPLORING', 'SHAPED', 'AGENT_READY', 'CLAIMED', 'DONE'];

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticketId = parseInt(id);
  if (isNaN(ticketId)) notFound();

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      comments: { orderBy: { createdAt: "asc" } },
      children: { orderBy: { priority: "desc" } },
      parent: true,
      project: true,
      reflections: { orderBy: { createdAt: "desc" } },
      blocking: {
        include: { dependentOn: { select: { id: true, title: true, status: true } } },
      },
      blockedBy: {
        include: { ticket: { select: { id: true, title: true, status: true } } },
      },
      refinementMessages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!ticket) notFound();

  const isBlocked = ticket.blockedBy.some(
    (dep: any) => dep.ticket.status !== 'DONE' && dep.ticket.status !== 'CLOSED'
  );

  const currentRefinementIndex = REFINEMENT_WORKFLOW_ORDER.indexOf(ticket.refinementStatus || 'RAW_IDEA');
  const nextRefinementStatus = currentRefinementIndex < REFINEMENT_WORKFLOW_ORDER.length - 1 ? REFINEMENT_WORKFLOW_ORDER[currentRefinementIndex + 1] : null;

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-900 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
          <Link href="/" className="hover:text-gray-700">Projects</Link>
          {ticket.project && (
            <>
              <span>/</span>
              <Link href={`/project/${ticket.projectId}`} className="hover:text-gray-700">{ticket.project.name}</Link>
            </>
          )}
          {ticket.parent && (
            <>
              <span>/</span>
              <Link href={`/ticket/${ticket.parent.id}`} className="hover:text-blue-600 text-blue-500">
                {ticket.parent.type} #{ticket.parent.id}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 font-medium">#{ticket.id}</span>
        </div>

        {/* Blocked banner */}
        {isBlocked && (
          <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm font-medium">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524L13.477 14.89zm1.414-1.414L6.524 5.11A6 6 0 0114.89 13.476zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" /></svg>
            This ticket is blocked by unresolved dependencies.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-7 border-b border-gray-100">
                {/* Header row */}
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 text-xs font-bold uppercase rounded border ${typeBadge[ticket.type] ?? 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                        {ticket.type}
                      </span>
                      <span className="text-gray-400 font-mono text-sm">#{ticket.id}</span>
                      {ticket.project && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200">{ticket.project.key}</span>
                      )}
                      {isBlocked && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded border border-red-200 font-semibold">BLOCKED</span>
                      )}
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">{ticket.title}</h1>
                  </div>
                  <Link
                    href={`/ticket/${ticket.id}/edit`}
                    className="shrink-0 px-3.5 py-1.5 text-sm font-medium bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Edit
                  </Link>
                </div>

                {/* Metadata grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg mb-6 text-sm">
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Status</div>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusPill[ticket.status] ?? ''}`}>
                      {ticket.status}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Priority</div>
                    <span className={`font-semibold ${
                      ticket.priority === 'CRITICAL' ? 'text-red-600' :
                      ticket.priority === 'HIGH' ? 'text-orange-600' : 'text-gray-900'
                    }`}>{ticket.priority}</span>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Assignee</div>
                    <span className="text-gray-900">{ticket.assignee || <span className="text-gray-400 italic">Unassigned</span>}</span>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Estimate</div>
                    <span className="text-gray-900">{ticket.estimate ? `${ticket.estimate} pts` : <span className="text-gray-400">—</span>}</span>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Created</div>
                    <span className="text-gray-600">{new Date(ticket.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold mb-1">Updated</div>
                    <span className="text-gray-600">{new Date(ticket.updatedAt).toLocaleString()}</span>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Description</h3>
                  {ticket.description ? (
                    <MarkdownViewer content={ticket.description} />
                  ) : (
                    <span className="text-gray-400 italic text-sm">No description provided.</span>
                  )}
                </div>

                {/* Acceptance Criteria & Technical Notes */}
                {(ticket.acceptanceCriteria || ticket.technicalNotes) && (
                  <div className="mt-6 space-y-4 border-t border-gray-100 pt-6">
                    {ticket.acceptanceCriteria && (
                      <details className="group border border-gray-200 rounded-lg bg-gray-50">
                        <summary className="cursor-pointer font-semibold text-sm text-gray-700 px-4 py-3 list-none flex justify-between items-center group-open:border-b group-open:border-gray-200 hover:bg-gray-100 transition-colors">
                          <span className="uppercase tracking-wide text-xs">Acceptance Criteria</span>
                          <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </summary>
                        <div className="p-4 bg-white rounded-b-lg">
                          <MarkdownViewer content={ticket.acceptanceCriteria} />
                        </div>
                      </details>
                    )}

                    {ticket.technicalNotes && (
                      <details className="group border border-gray-200 rounded-lg bg-gray-50">
                        <summary className="cursor-pointer font-semibold text-sm text-gray-700 px-4 py-3 list-none flex justify-between items-center group-open:border-b group-open:border-gray-200 hover:bg-gray-100 transition-colors">
                          <span className="uppercase tracking-wide text-xs">Technical Notes</span>
                          <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </summary>
                        <div className="p-4 bg-white rounded-b-lg">
                          <MarkdownViewer content={ticket.technicalNotes} />
                        </div>
                      </details>
                    )}
                  </div>
                )}
              </div>

              {/* Status bar */}
              <div className="bg-gray-50 px-7 py-3 flex gap-2 border-t border-gray-100 flex-wrap">
                {(['OPEN', 'IN_PROGRESS', 'DONE', 'CLOSED'] as const).map((s) => (
                  <form key={s} action={async () => { 'use server'; await updateStatus(ticket.id, s); }}>
                    <SubmitButton className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition ${
                      ticket.status === s
                        ? s === 'DONE' ? 'bg-green-100 text-green-800 border border-green-200 shadow-inner'
                          : s === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200 shadow-inner'
                          : 'bg-gray-200 text-gray-800 shadow-inner'
                        : 'bg-white border border-gray-200 hover:bg-gray-50'
                    }`}>
                      {s === 'IN_PROGRESS' ? 'In Progress' : s.charAt(0) + s.slice(1).toLowerCase()}
                    </SubmitButton>
                  </form>
                ))}
              </div>

              {/* Refinement Status bar */}
              <div className="bg-slate-50 px-7 py-3 flex justify-between items-center border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] uppercase tracking-wide text-slate-400 font-bold">Refinement Workflow:</span>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs border ${refinementPill[ticket.refinementStatus || 'RAW_IDEA']}`}>
                    {ticket.refinementStatus || 'RAW_IDEA'}
                  </span>
                </div>
                {nextRefinementStatus && (
                  <form action={async () => { 'use server'; await updateRefinementStatus(ticket.id, nextRefinementStatus); }}>
                    <SubmitButton className="px-3.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white rounded-lg transition shadow-sm flex items-center gap-1.5">
                      Advance to {nextRefinementStatus.replace('_', ' ')}
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                    </SubmitButton>
                  </form>
                )}
              </div>
            </div>

            {/* Dependencies */}
            {(ticket.blockedBy.length > 0 || ticket.blocking.length > 0) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Dependencies</h3>
                {ticket.blockedBy.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Blocked by</p>
                    <div className="space-y-2">
                      {ticket.blockedBy.map((dep) => (
                        <Link href={`/ticket/${dep.ticket.id}`} key={dep.ticket.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-red-100 bg-red-50 hover:border-red-200 transition">
                          <svg className="w-4 h-4 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524L13.477 14.89zm1.414-1.414L6.524 5.11A6 6 0 0114.89 13.476zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd"/></svg>
                          <span className="text-sm font-medium text-gray-800 flex-1">#{dep.ticket.id} {dep.ticket.title}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${statusPill[dep.ticket.status] ?? ''}`}>{dep.ticket.status}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {ticket.blocking.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-2">Blocking</p>
                    <div className="space-y-2">
                      {ticket.blocking.map((dep) => (
                        <Link href={`/ticket/${dep.dependentOn.id}`} key={dep.dependentOn.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-orange-100 bg-orange-50 hover:border-orange-200 transition">
                          <svg className="w-4 h-4 text-orange-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          <span className="text-sm font-medium text-gray-800 flex-1">#{dep.dependentOn.id} {dep.dependentOn.title}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${statusPill[dep.dependentOn.status] ?? ''}`}>{dep.dependentOn.status}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activity & Comments */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-5 flex items-center gap-2">
                Activity & Comments
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full font-normal">{ticket.comments.length}</span>
              </h3>
              <div className="space-y-4 mb-6">
                {ticket.comments.map((comment) => {
                  const isAgent = comment.author.toLowerCase() !== 'user' && comment.author.toLowerCase() !== 'human';
                  return (
                    <div key={comment.id} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isAgent ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {isAgent ? '⚡' : comment.author.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className={`p-3.5 rounded-lg rounded-tl-none text-sm ${
                          isAgent ? 'bg-emerald-50 border border-emerald-100' : 'bg-gray-50 border border-gray-100'
                        }`}>
                          <div className="flex justify-between items-baseline mb-1.5">
                            <span className="font-semibold text-gray-900 text-xs flex items-center gap-1">
                              {comment.author}
                              {isAgent && (
                                <span className="text-[9px] font-bold px-1 py-0.5 bg-emerald-200 text-emerald-800 rounded uppercase tracking-wide ml-0.5">Agent</span>
                              )}
                            </span>
                            <span className="text-[10px] text-gray-400">{new Date(comment.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="mt-1.5">
                            <MarkdownViewer content={comment.content} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {ticket.comments.length === 0 && (
                  <p className="text-gray-400 italic text-sm text-center py-4">No activity yet.</p>
                )}
              </div>

              <form action={addComment} className="relative">
                <input type="hidden" name="ticketId" value={ticket.id} />
                <textarea
                  name="content"
                  required
                  className="w-full rounded-lg border border-gray-200 p-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-28 text-sm resize-none"
                  rows={3}
                  placeholder="Add a comment..."
                />
                <SubmitButton
                  className="absolute bottom-3 right-3 bg-blue-600 text-white px-3.5 py-1.5 rounded-md hover:bg-blue-700 transition text-sm font-medium"
                  loadingText="Posting..."
                >
                  Post
                </SubmitButton>
              </form>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            {/* Refinement Copilot */}
            <RefinementChat ticketId={ticket.id} initialMessages={ticket.refinementMessages} />

            {/* Child Items */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4 flex justify-between items-center">
                Child Items
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full font-normal">{ticket.children.length}</span>
              </h3>

              {/* Quick Create */}
              <form action={createTicket} className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-[10px] font-semibold text-gray-500 mb-2 uppercase tracking-wide">Add Sub-item</p>
                <input type="hidden" name="parentId" value={ticket.id} />
                {ticket.project && <input type="hidden" name="projectId" value={ticket.project.id} />}
                <input
                  name="title"
                  type="text"
                  required
                  placeholder="Sub-task title..."
                  className="w-full text-sm rounded-md border border-gray-300 p-2 mb-2 focus:ring-1 focus:ring-blue-400"
                />
                <div className="flex gap-2">
                  <select name="type" className="text-xs rounded-md border border-gray-300 p-1.5 bg-white flex-1">
                    {ticket.type === 'EPIC' ? (
                      <option value="STORY">Story</option>
                    ) : (
                      <option value="TASK">Task</option>
                    )}
                    <option value="BUG">Bug</option>
                  </select>
                  <select name="priority" className="text-xs rounded-md border border-gray-300 p-1.5 bg-white flex-1">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                  <SubmitButton className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded hover:bg-blue-700 font-medium" loadingText="Adding...">Add</SubmitButton>
                </div>
              </form>

              {ticket.children.length > 0 ? (
                <ul className="space-y-2">
                  {ticket.children.map((child) => (
                    <li key={child.id}>
                      <Link href={`/ticket/${child.id}`} className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition">
                        <span className={`text-[10px] font-bold px-1 rounded uppercase ${typeBadge[child.type] ?? 'bg-gray-50 text-gray-600'}`}>
                          {child.type}
                        </span>
                        <span className="flex-1 text-sm text-gray-800 truncate">{child.title}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${statusPill[child.status] ?? ''}`}>
                          {child.status === 'IN_PROGRESS' ? 'WIP' : child.status}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400 text-center py-2">No child items.</p>
              )}
            </div>

            {/* Analyst Reflections */}
            {ticket.reflections.length > 0 && (
              <div className="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <h3 className="text-sm font-semibold text-amber-700 uppercase tracking-wide mb-4 flex justify-between items-center">
                  💭 Analyst Notes
                  <span className="bg-amber-50 text-amber-600 text-xs px-2 py-0.5 rounded-full font-normal border border-amber-100">{ticket.reflections.length}</span>
                </h3>
                <div className="space-y-3">
                  {ticket.reflections.map((r) => (
                    <div key={r.id} className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                      <div className="flex items-center justify-between mb-1.5 text-[10px] text-amber-600">
                        <span className="font-semibold">{r.author}</span>
                        <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      {r.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {r.tags.map((tag) => (
                            <span key={tag} className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-mono">{tag}</span>
                          ))}
                        </div>
                      )}
                      <div className="mt-1">
                        <MarkdownViewer content={r.content} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

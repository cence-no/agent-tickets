import { prisma } from "@/lib/prisma";
import { createProject } from "./actions";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const projects = await prisma.project.findMany({
    include: {
      tickets: {
        select: { status: true, type: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const mcpUrl = process.env.NEXT_PUBLIC_MCP_URL ?? '/sse';

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Projects</h1>
            <div className="flex items-center gap-3">
              <Link href="/architecture" className="text-gray-500 hover:text-gray-700 text-sm font-semibold transition">
                Architecture
              </Link>
              <Link href="/refine" className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm transition">
                <span>💭</span>
                <span>Refinement Board</span>
              </Link>
            </div>
          </div>
          <p className="text-gray-500 mt-1">Select a project to manage tickets, or connect an agent via MCP.</p>
        </header>

        {/* MCP Bridge Card */}
        <div className="mb-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-5 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-200">MCP Server Active</span>
            </div>
            <h2 className="text-lg font-bold">Connect your AI agent</h2>
            <p className="text-blue-100 text-sm mt-0.5">
              28 tools available — create, search, update and link tickets via Model Context Protocol.
            </p>
          </div>
          <div className="shrink-0 bg-white/10 border border-white/20 rounded-lg px-4 py-3 font-mono text-sm text-white backdrop-blur-sm min-w-[200px]">
            <div className="text-blue-200 text-[10px] font-semibold uppercase tracking-wider mb-1">SSE Endpoint</div>
            <div className="flex items-center gap-2">
              <code className="text-white text-sm break-all">{mcpUrl}</code>
            </div>
            <div className="text-blue-200 text-[10px] mt-2">Tools: create_ticket · search_tickets · start_session · get_agent_queue · claim_ticket · add_reflection · mark_agent_ready · ...</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {projects.map((project: any) => {
            const total = project.tickets.length;
            const done = project.tickets.filter((t: any) => t.status === 'DONE' || t.status === 'CLOSED').length;
            const inProgress = project.tickets.filter((t: any) => t.status === 'IN_PROGRESS').length;
            const open = project.tickets.filter((t: any) => t.status === 'OPEN').length;
            const bugs = project.tickets.filter((t: any) => t.type === 'BUG').length;
            const progress = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <Link href={`/project/${project.id}`} key={project.id} className="block group">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-200 transition h-full flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                      {project.key.substring(0, 2)}
                    </div>
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-medium">
                      {total} tickets
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{project.name}</h2>
                  <p className="text-gray-500 text-sm flex-1 mb-4">{project.description || "No description provided."}</p>

                  {/* Progress bar */}
                  {total > 0 && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Status pills */}
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-50">
                    {inProgress > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800">{inProgress} in progress</span>
                    )}
                    {open > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">{open} open</span>
                    )}
                    {bugs > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-800">{bugs} bugs</span>
                    )}
                    {done > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-800">{done} done</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Create New Project Card */}
          <label htmlFor="create-project-toggle" className="block cursor-pointer group">
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-blue-400 hover:bg-blue-50 transition h-full min-h-[180px]">
              <span className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 mb-3 group-hover:text-blue-500 group-hover:border-blue-200 transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              </span>
              <h3 className="font-semibold text-gray-900">New Project</h3>
              <p className="text-sm text-gray-500 mt-1">Start a new workspace</p>
            </div>
          </label>
        </div>

        {/* Collapsible Create Project Form */}
        <input type="checkbox" id="create-project-toggle" className="hidden peer" />
        <div className="hidden peer-checked:block max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Create Project</h2>
          <form action={createProject} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
              <input name="name" type="text" required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="My Awesome Project" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Key <span className="text-gray-400 font-normal">(up to 4 chars)</span></label>
              <input name="key" type="text" required maxLength={4} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 uppercase" placeholder="PROJ" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea name="description" rows={3} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="A short description of the project's goals."></textarea>
            </div>
            <button type="submit" className="w-full bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 font-semibold transition">
              Create Project
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

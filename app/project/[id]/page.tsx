import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function ProjectLandingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = parseInt(id);
  if (isNaN(projectId)) notFound();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) notFound();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <div className="max-w-5xl mx-auto p-8">
        <header className="mb-12">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/" className="text-gray-500 hover:text-gray-700 text-sm font-medium">&larr; All Projects</Link>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
            {project.name}
            <span className="text-lg text-gray-400 font-normal font-mono bg-gray-100 px-2 py-0.5 rounded">
              {project.key}
            </span>
          </h1>
          {project.description && (
            <p className="text-gray-600 text-lg mt-3 max-w-2xl">{project.description}</p>
          )}
        </header>

        <section className="mb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href={`#process`} className="group">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-indigo-300 hover:shadow-md transition h-full flex flex-col">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">Read the Process</h2>
              <p className="text-gray-500 text-sm flex-1">Understand the workflow, lifecycle stages, and how agents interact with this project.</p>
            </div>
          </Link>

          <Link href={`/project/${project.id}/dashboard`} className="group">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-blue-300 hover:shadow-md transition h-full flex flex-col">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">Dashboard</h2>
              <p className="text-gray-500 text-sm flex-1">View the active Kanban board, manage open tickets, and track progress.</p>
            </div>
          </Link>

          <Link href={`/roadmap`} className="group">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-purple-300 hover:shadow-md transition h-full flex flex-col">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">Roadmap</h2>
              <p className="text-gray-500 text-sm flex-1">Explore high-level epics across all projects and see the big picture.</p>
            </div>
          </Link>
        </section>

        <section id="process" className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 scroll-mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Project Process & Workflow</h2>
          
          <div className="prose prose-indigo max-w-none text-gray-600">
            <p className="text-lg leading-relaxed mb-6">
              Welcome to the <strong>{project.name}</strong> workspace. This project uses an AI-assisted ticket management 
              lifecycle to bridge the gap between human project managers and autonomous coding agents.
            </p>

            <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. The Hierarchy</h3>
            <ul className="space-y-3 list-disc pl-5">
              <li><strong>Epics:</strong> High-level initiatives or features that span multiple weeks. Tracked on the Roadmap.</li>
              <li><strong>User Stories:</strong> Actionable units of work delivering specific value, linked to Epics.</li>
              <li><strong>Tasks / Bugs:</strong> Granular implementation steps or fixes required to complete a Story.</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. The Refinement Lifecycle</h3>
            <p className="mb-4">Tickets begin as raw ideas and move through a structured refinement process before an agent can claim them:</p>
            <ol className="space-y-3 list-decimal pl-5">
              <li><span className="font-semibold text-gray-800">RAW_IDEA:</span> A simple placeholder or quick thought.</li>
              <li><span className="font-semibold text-gray-800">SHAPED:</span> Detailed description and basic requirements have been added.</li>
              <li><span className="font-semibold text-gray-800 text-blue-600">AGENT_READY:</span> Acceptance criteria and technical notes are finalized. The ticket is now visible in the AI Agent's queue.</li>
              <li><span className="font-semibold text-gray-800 text-yellow-600">CLAIMED:</span> An AI agent (e.g., Gemini CLI) has picked up the ticket via MCP and is actively working on it.</li>
            </ol>

            <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Execution via MCP</h3>
            <p className="mb-4">
              AI agents connect to this system using the Model Context Protocol (MCP). When a ticket is in the <strong>AGENT_READY</strong> state, 
              agents can read the Acceptance Criteria, implement the necessary code changes in their local environment, run tests, and automatically 
              transition the ticket to <strong>DONE</strong> while leaving a summary comment of the work performed.
            </p>
            
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mt-6">
              <p className="text-blue-800 text-sm font-medium m-0">
                <strong>Next Steps:</strong> Head over to the <Link href={`/project/${project.id}/dashboard`} className="underline hover:text-blue-900">Dashboard</Link> to view the active Kanban board, or check the <Link href="/roadmap" className="underline hover:text-blue-900">Roadmap</Link> to see how Epics are progressing.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

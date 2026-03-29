import React from 'react';
import Link from 'next/link';

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <main className="max-w-5xl mx-auto space-y-12">
        <header className="border-b border-zinc-200 pb-8">
          <div className="flex items-center gap-2 mb-4 text-sm font-medium text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span className="text-zinc-900">Architecture</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            Agent Tickets Architecture
          </h1>
          <p className="mt-4 text-lg text-zinc-600 max-w-3xl">
            A pass-through management engine designed to bridge the gap between human project planning and autonomous AI execution.
          </p>
        </header>

        {/* 1. Passive Engine Philosophy */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">01</span>
            Passive Engine Philosophy
          </h2>
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm leading-relaxed text-zinc-700 space-y-4">
            <p>
              Unlike traditional management tools, Agent Tickets is a <strong>Passive Engine</strong>. It does not run a persistent 
              background loop to perform work. Instead, it provides the <strong>Contextual Surface</strong> for autonomous agents 
              to inhabit.
            </p>
            <p>
              The system manages the state of truth (Tickets, Epics, Stories) and exposes it via standardized interfaces 
              (Web UI and MCP), allowing human Business Analysts to "shape" work that external workers then "consume."
            </p>
          </div>
        </section>

        {/* 2. The Refinement Copilot */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm">02</span>
            Internal Multi-Agent Orchestration
          </h2>
          <p className="text-zinc-600 max-w-3xl">
            The **Refinement Copilot** is a serverless multi-agent team integrated directly into the Next.js backend. 
            It uses the Vercel AI SDK and OpenAI to provide expert consultations during the refinement phase.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
              <h3 className="font-bold text-zinc-900 mb-2 flex items-center gap-2">
                <span className="text-indigo-500">🎭</span> Dynamic Persona Routing
              </h3>
              <p className="text-sm text-zinc-600">
                The backend analyzes user messages for &quot;mentions&quot; (e.g., <code>@QA</code>, <code>@Tech</code>). 
                Based on these cues, the system dynamically re-configures the system prompt to inhabit a specialized 
                engineering persona with specific domain knowledge.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
              <h3 className="font-bold text-zinc-900 mb-2 flex items-center gap-2">
                <span className="text-green-500">⚡</span> Autonomous Tool Use
              </h3>
              <p className="text-sm text-zinc-600">
                Agents are equipped with <strong>Prisma-backed tools</strong>. They can move tickets to <code>AGENT_READY</code>, 
                update description fields, or create sub-tasks autonomously when the Business Analyst confirms their suggestions 
                in the chat.
              </p>
            </div>
          </div>
        </section>

        {/* 3. The MCP Bridge */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-sm">03</span>
            The MCP Bridge (External Interface)
          </h2>
          <div className="bg-zinc-900 text-zinc-300 p-8 rounded-2xl shadow-xl font-mono text-sm leading-relaxed">
            <div className="text-emerald-400 mb-4">// Model Context Protocol (MCP) Integration</div>
            <p className="mb-2">Endpoint: <span className="text-white">/sse</span> (Server-Sent Events)</p>
            <p className="mb-2">Capability: <span className="text-white">Read/Write Access</span> to Ticket Database</p>
            <p className="mb-6">Tools Exposed: <span className="text-white">28 specialized operations</span></p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
              <div className="flex justify-between border-b border-zinc-800 pb-1">
                <span className="text-zinc-500">get_agent_queue</span>
                <span className="text-emerald-500">Retrieves AGENT_READY tasks</span>
              </div>
              <div className="flex justify-between border-b border-zinc-800 pb-1">
                <span className="text-zinc-500">claim_ticket</span>
                <span className="text-emerald-500">Locks task for implementation</span>
              </div>
              <div className="flex justify-between border-b border-zinc-800 pb-1">
                <span className="text-zinc-500">add_comment</span>
                <span className="text-emerald-500">Logs progress & findings</span>
              </div>
              <div className="flex justify-between border-b border-zinc-800 pb-1">
                <span className="text-zinc-500">mark_done</span>
                <span className="text-emerald-500">Finalizes work lifecycle</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Data Integrity */}
        <section className="space-y-6 border-t border-zinc-200 pt-10">
          <h2 className="text-2xl font-bold text-zinc-900">Data Flow & Persistence</h2>
          <p className="text-zinc-600 leading-relaxed max-w-3xl">
            The system uses <strong>Prisma ORM</strong> with a PostgreSQL backend to maintain strict relational integrity. 
            Refinement threads are persisted in the <code>RefinementMessage</code> table, ensuring that the &quot;thinking history&quot; 
            of a ticket is preserved alongside its technical specifications. This context is automatically injected into 
            every AI generation to maintain continuity.
          </p>
          
          <div className="bg-zinc-100 p-6 rounded-xl border border-zinc-200">
            <h4 className="font-bold text-zinc-900 mb-3 text-sm uppercase tracking-wide">Human-in-the-Loop (HITL) Guardrails</h4>
            <ul className="space-y-3 text-sm text-zinc-600">
              <li className="flex gap-2">
                <span className="text-blue-500">●</span>
                Every autonomous agent action (Tool Use) triggers a real-time UI refresh for human oversight.
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500">●</span>
                Critical status transitions (moving to DONE) require evidence (comments) logged via MCP.
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500">●</span>
                Internal agents cannot delete tickets; only human users possess destructive permissions.
              </li>
            </ul>
          </div>
        </section>

        <footer className="pt-12 text-center">
          <Link href="/" className="text-blue-600 font-bold hover:underline">
            &larr; Return to Project Dashboard
          </Link>
        </footer>
      </main>
    </div>
  );
}

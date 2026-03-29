import React from 'react';
import Link from 'next/link';

export default function RefinementProcessPage() {
  const personas = [
    {
      name: "Product Owner (Generalist)",
      icon: "📋",
      tag: "Default",
      focus: "Refining raw ideas, suggesting high-level goals, and splitting large features into smaller, manageable stories.",
      example: "How should we split this epic into smaller tasks?"
    },
    {
      name: "QA Engineer",
      icon: "🧪",
      tag: "@QA",
      focus: "Identifying edge cases, defining testability, and drafting rigorous Acceptance Criteria to ensure quality.",
      example: "@QA what are the potential edge cases for the user registration flow?"
    },
    {
      name: "Technical Architect",
      icon: "🏗️",
      tag: "@Tech / @Architect",
      focus: "Evaluating feasibility, suggesting data models, and drafting Technical Notes for implementation.",
      example: "@Tech what is the recommended database schema for this messaging system?"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/refine" className="text-gray-500 hover:text-gray-700 text-sm font-medium">&larr; Back to Refinement Board</Link>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">Refinement Process</h1>
          <p className="text-gray-500 text-lg">How the Multi-Agent Copilot helps transform raw ideas into agent-ready specifications.</p>
        </header>

        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">The Interactive Refinement Loop</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Refinement is no longer a solitary task for the Business Analyst. With the <strong>Refinement Copilot</strong>, 
            you can collaborate with a team of specialized AI agents to ensure every ticket is high-quality, 
            technically feasible, and ready for autonomous execution.
          </p>

          <div className="grid grid-cols-1 gap-6">
            {personas.map((p) => (
              <div key={p.name} className="flex gap-4 p-5 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-12 h-12 bg-white rounded-lg shadow-sm border border-gray-200 flex items-center justify-center text-2xl shrink-0">
                  {p.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-gray-900">{p.name}</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                      {p.tag}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{p.focus}</p>
                  <div className="text-xs text-gray-400 italic font-mono bg-white p-2 rounded border border-gray-100">
                    &quot;{p.example}&quot;
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-8 mb-12">
          <h2 className="text-2xl font-bold px-2">Refinement Workflow</h2>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">1</div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Initiate on the Scratch Pad</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Start by jotting down thoughts in the <strong>Analyst Scratch Pad</strong> on the Refinement Board. 
                  When an idea crystallizes, promote it to an <code>IDEA</code> ticket to start the formal process.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">2</div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Consult the Copilot</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Open the ticket and use the <strong>Refinement Copilot</strong> in the sidebar. Use mentions like <code>@QA</code> 
                  or <code>@Tech</code> to get specific feedback. The Copilot is aware of the current ticket description 
                  and all previous comments.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">3</div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Shape the Specification</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  As the agents generate drafts for <strong>Acceptance Criteria</strong> or <strong>Technical Notes</strong>, 
                  review and refine them. Once satisfied, click <strong>Edit</strong> on the ticket to save the finalized 
                  specifications.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">4</div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Promote to Agent Ready</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  When the ticket has robust criteria and technical guidance, transition its <strong>Refinement Status</strong> to 
                  <code>AGENT_READY</code>. The ticket will now appear in the queue for autonomous coding agents to pick up via MCP.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="bg-indigo-900 rounded-2xl p-8 text-white shadow-xl overflow-hidden relative">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Ready to refine?</h2>
            <p className="text-indigo-100 mb-6">Head back to the board and start collaborating with your new AI team.</p>
            <Link href="/refine" className="bg-white text-indigo-900 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors inline-block">
              Open Refinement Board
            </Link>
          </div>
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-800 rounded-full opacity-50 blur-3xl"></div>
          <div className="absolute bottom-0 right-0 mr-8 mb-8 text-6xl opacity-20 select-none">✨</div>
        </footer>
      </div>
    </div>
  );
}

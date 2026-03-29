"use client";

import { useState } from "react";
import { Bot, CheckCircle, Code, ListTodo, Edit2, Save, X, Plus, Trash2 } from "lucide-react";

export default function AgentsAdminPage() {
  const [agents, setAgents] = useState([
    {
      id: "product-owner",
      name: "Product Owner (Generalist)",
      trigger: "Default",
      description: "Acts as the primary AI Copilot. Specializes in refining raw ideas, suggesting high-level goals, and breaking down large epics into manageable stories.",
      icon: "list",
      color: "bg-blue-50 border-blue-200",
      iconColor: "text-blue-600",
      capabilities: ["Story Splitting", "Requirements Gathering", "Workflow Management"]
    },
    {
      id: "qa-engineer",
      name: "QA Engineer",
      trigger: "@qa",
      description: "Focuses on quality assurance and edge case identification. Generates rigorous Acceptance Criteria and ensures testability of the tickets.",
      icon: "check",
      color: "bg-emerald-50 border-emerald-200",
      iconColor: "text-emerald-600",
      capabilities: ["Acceptance Criteria", "Edge Case Discovery", "Test Planning"]
    },
    {
      id: "tech-architect",
      name: "Technical Architect",
      trigger: "@tech or @architect",
      description: "Provides deep technical feasibility analysis, architecture recommendations, data modeling, and drafts detailed Technical Notes for developers.",
      icon: "code",
      color: "bg-indigo-50 border-indigo-200",
      iconColor: "text-indigo-600",
      capabilities: ["Technical Notes", "Data Modeling", "Feasibility Analysis"]
    }
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>(null);
  const [newCapability, setNewCapability] = useState("");

  const handleEdit = (agent: any) => {
    setEditingId(agent.id);
    setEditForm({ ...agent, capabilities: [...agent.capabilities] });
    setNewCapability("");
  };

  const handleSave = () => {
    setAgents(agents.map(a => a.id === editingId ? editForm : a));
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const addCapability = () => {
    if (newCapability.trim()) {
      setEditForm({
        ...editForm,
        capabilities: [...editForm.capabilities, newCapability.trim()]
      });
      setNewCapability("");
    }
  };

  const removeCapability = (index: number) => {
    const newCaps = [...editForm.capabilities];
    newCaps.splice(index, 1);
    setEditForm({ ...editForm, capabilities: newCaps });
  };

  const renderIcon = (type: string, colorClass: string) => {
    switch (type) {
      case "list": return <ListTodo className={`w-5 h-5 ${colorClass}`} />;
      case "check": return <CheckCircle className={`w-5 h-5 ${colorClass}`} />;
      case "code": return <Code className={`w-5 h-5 ${colorClass}`} />;
      default: return <Bot className={`w-5 h-5 ${colorClass}`} />;
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div className="flex justify-between items-start mb-2">
        <h1 className="text-2xl font-bold text-slate-900">Implemented Agents</h1>
      </div>
      <p className="text-slate-600 mb-8 max-w-3xl">
        These specialized AI personas are currently deployed in the Refinement Chat. You can trigger specific agents by using their respective <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-sm">@mentions</code>.
      </p>

      <div className="space-y-6">
        {agents.map((agent) => (
          <div key={agent.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-md">
            
            {/* Header/Icon Area */}
            <div className={`md:w-64 p-6 ${agent.color} border-b md:border-b-0 md:border-r flex flex-col items-center justify-center text-center relative`}>
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 border border-white/50">
                {renderIcon(agent.icon, agent.iconColor)}
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{agent.name}</h3>
              <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/80 text-slate-700 shadow-sm border border-white/50">
                Trigger: <span className="ml-1.5 text-pink-600 font-mono">{agent.trigger}</span>
              </div>
            </div>
            
            {/* Details Area */}
            <div className="p-6 flex-1 flex flex-col relative group">
              {editingId === agent.id ? (
                // EDIT MODE
                <div className="space-y-4 flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Edit Persona</h4>
                    <div className="flex gap-2">
                      <button onClick={handleCancel} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                      <button onClick={handleSave} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors shadow-sm">
                        <Save className="w-4 h-4" /> Save
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Agent Name</label>
                    <input 
                      type="text" 
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description / Focus Area</label>
                    <textarea 
                      value={editForm.description}
                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Core Capabilities</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {editForm.capabilities.map((cap: string, i: number) => (
                        <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 pr-1.5">
                          {cap}
                          <button onClick={() => removeCapability(i)} className="text-slate-400 hover:text-red-500 transition-colors p-0.5 rounded hover:bg-slate-200">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={newCapability}
                        onChange={(e) => setNewCapability(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCapability()}
                        placeholder="Add new capability..."
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-all"
                      />
                      <button onClick={addCapability} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-md shadow-sm transition-colors flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                // VIEW MODE
                <>
                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleEdit(agent)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-600 text-sm font-medium rounded-md shadow-sm transition-all"
                    >
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                  </div>
                  
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Focus Area</h4>
                  <p className="text-slate-700 mb-8 text-sm leading-relaxed max-w-2xl">
                    {agent.description}
                  </p>
                  
                  <div className="mt-auto">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Core Capabilities</h4>
                    <div className="flex flex-wrap gap-2">
                      {agent.capabilities.map((cap, i) => (
                        <span key={i} className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 shadow-sm">
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
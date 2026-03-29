export default function AdminPage() {
  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Admin Overview</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <p className="text-slate-600 mb-4">
          Welcome to the Agent Tickets administration dashboard. Use the sidebar to navigate through system configurations, manage deployed AI agents, and adjust global settings.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <h3 className="font-semibold text-blue-900">System Status</h3>
            <p className="text-sm text-blue-700 mt-1">All services operational</p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <h3 className="font-semibold text-emerald-900">Active Agents</h3>
            <p className="text-sm text-emerald-700 mt-1">3 Specialized Personas</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
            <h3 className="font-semibold text-indigo-900">MCP Protocol</h3>
            <p className="text-sm text-indigo-700 mt-1">Connected (/sse)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

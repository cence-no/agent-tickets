import { prisma } from "@/lib/prisma";
import { updateTicketDetails } from "@/app/actions";
import { notFound } from "next/navigation";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function EditTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticketId = parseInt(id);

  if (isNaN(ticketId)) notFound();

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
  });

  const projects = await prisma.project.findMany();

  if (!ticket) notFound();

  const updateAction = updateTicketDetails.bind(null, ticket.id);

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link href={`/ticket/${ticket.id}`} className="text-blue-600 hover:underline mb-6 inline-block">
          &larr; Cancel & Back
        </Link>
        
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold mb-6">Edit Ticket #{ticket.id}</h1>
            
            <form action={updateAction} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                        name="title"
                        type="text"
                        defaultValue={ticket.title}
                        required
                        className="w-full rounded-lg border-gray-300 shadow-sm border p-3 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                        name="description"
                        defaultValue={ticket.description || ""}
                        rows={6}
                        className="w-full rounded-lg border-gray-300 shadow-sm border p-3 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select 
                            name="type" 
                            defaultValue={ticket.type}
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 bg-white"
                        >
                            <option value="STORY">User Story</option>
                            <option value="TASK">Task</option>
                            <option value="BUG">Bug</option>
                            <option value="EPIC">Epic</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                        <select 
                            name="priority" 
                            defaultValue={ticket.priority}
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 bg-white"
                        >
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                            <option value="CRITICAL">Critical</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select 
                            name="status" 
                            defaultValue={ticket.status}
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 bg-white"
                        >
                            <option value="OPEN">Open</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="DONE">Done</option>
                            <option value="CLOSED">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                        <select 
                            name="projectId" 
                            defaultValue={ticket.projectId || ""}
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 bg-white"
                        >
                            <option value="">No Project</option>
                            {projects.map((p: any) => (
                                <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
                            ))}
                        </select>
                    </div>
                     <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                        <input
                            name="assignee"
                            type="text"
                            defaultValue={ticket.assignee || ""}
                            placeholder="e.g. agent-1 or email"
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                     <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Parent Ticket ID</label>
                        <input
                            name="parentId"
                            type="number"
                            defaultValue={ticket.parentId || ""}
                            placeholder="e.g. 42"
                            className="w-full rounded-lg border-gray-300 shadow-sm border p-3 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">ID of the parent Epic or Story.</p>
                    </div>
                </div>

                <div className="pt-4 flex gap-4">
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium shadow-sm"
                    >
                        Save Changes
                    </button>
                     <Link href={`/ticket/${ticket.id}`} className="bg-white text-gray-700 border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition font-medium">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
}

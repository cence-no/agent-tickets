'use client';

import { useState, useTransition, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Link from 'next/link';
import { updateStatus } from '@/app/actions';

const priorityBar: Record<string, string> = {
  CRITICAL: 'bg-red-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-blue-400',
  LOW: 'bg-gray-300',
};

const typeBadge: Record<string, string> = {
  BUG: 'bg-red-50 text-red-700 border-red-100',
  STORY: 'bg-green-50 text-green-700 border-green-100',
  EPIC: 'bg-purple-50 text-purple-700 border-purple-100',
  TASK: 'bg-gray-50 text-gray-600 border-gray-100',
};

type Ticket = {
  id: number;
  title: string;
  type: string;
  priority: string;
  status: string;
  assignee: string | null;
  estimate: number | null;
  _count: { children: number; comments: number };
};

type KanbanBoardProps = {
  initialColumns: Record<string, Ticket[]>;
  columnConfig: { key: string; label: string; accent: string; header: string }[];
};

export function KanbanBoard({ initialColumns, columnConfig }: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialColumns);
  const [isPending, startTransition] = useTransition();

  // Handle SSR mismatches with DragDropContext
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const onDragEnd = (result: any) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceCol = columns[source.droppableId] || [];
    const destCol = columns[destination.droppableId] || [];
    const sourceItems = [...sourceCol];
    const destItems = source.droppableId === destination.droppableId ? sourceItems : [...destCol];

    const [removed] = sourceItems.splice(source.index, 1);
    
    // Update local state optimistically
    removed.status = destination.droppableId;
    destItems.splice(destination.index, 0, removed);

    setColumns({
      ...columns,
      [source.droppableId]: sourceItems,
      [destination.droppableId]: destItems,
    });

    // Call server action
    startTransition(() => {
      updateStatus(parseInt(draggableId), destination.droppableId);
    });
  };

  if (!mounted) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
        {columnConfig.map(({ key, label, accent, header }) => (
          <div key={key} className={`rounded-xl border-2 ${accent} overflow-hidden flex flex-col bg-white/50`}>
            <div className={`${header} px-4 py-3 flex justify-between items-center border-b ${accent.replace('border-', 'border-').replace('300', '200')}`}>
              <span className="font-semibold text-gray-700 text-sm">{label}</span>
              <span className="text-xs font-bold bg-white text-gray-600 px-2 py-0.5 rounded-full shadow-sm">
                {columns[key]?.length || 0}
              </span>
            </div>
            
            <Droppable droppableId={key}>
              {(provided, snapshot) => (
                <div 
                  ref={provided.innerRef} 
                  {...provided.droppableProps}
                  className={`flex-1 p-2 space-y-2 min-h-[150px] transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50/50' : ''}`}
                >
                  {columns[key]?.map((ticket, index) => (
                    <Draggable key={ticket.id.toString()} draggableId={ticket.id.toString()} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`block group ${snapshot.isDragging ? 'opacity-90 shadow-xl scale-[1.02] rotate-1 z-50' : ''} transition-transform`}
                          style={provided.draggableProps.style}
                        >
                          <div className="bg-white rounded-lg border border-gray-100 hover:border-blue-200 hover:shadow-md transition p-3 relative overflow-hidden">
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${priorityBar[ticket.priority] ?? 'bg-gray-200'}`} />
                            <div className="pl-2">
                              <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase ${typeBadge[ticket.type] ?? 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                                  {ticket.type}
                                </span>
                                <Link href={`/ticket/${ticket.id}`} className="text-[10px] text-gray-400 hover:text-blue-500 font-mono">#{ticket.id}</Link>
                                {ticket.assignee && (
                                  <span className="ml-auto text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full font-medium truncate max-w-[80px]">
                                    {ticket.assignee.split('@')[0]}
                                  </span>
                                )}
                              </div>
                              <Link href={`/ticket/${ticket.id}`}>
                                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                                  {ticket.title}
                                </h3>
                              </Link>
                              <div className="mt-2 flex items-center gap-2 text-[10px] text-gray-400">
                                {ticket._count.children > 0 && (
                                  <span>⬡ {ticket._count.children} sub</span>
                                )}
                                {ticket._count.comments > 0 && (
                                  <span>💬 {ticket._count.comments}</span>
                                )}
                                {ticket.estimate && (
                                  <span className="ml-auto font-semibold text-gray-500">{ticket.estimate}pt</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {columns[key]?.length === 0 && !snapshot.isDraggingOver && (
                    <div className="text-center py-6 text-xs text-gray-400 italic pointer-events-none">Drop tickets here</div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}

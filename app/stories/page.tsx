import { prisma } from '../../lib/prisma';
import Link from 'next/link';
import StoryList from './StoryList';

export const dynamic = 'force-dynamic';

const StoriesPage = async () => {
  const stories = await prisma.ticket.findMany({
    where: {
      NOT: {
        status: 'DONE',
      },
      refinementStatus: 'AGENT_READY',
      children: {
        none: {} // Only fetch leaf nodes (tickets with NO children)
      }
    },
    orderBy: {
      rank: { sort: 'asc', nulls: 'last' },
    },
    include: {
      parent: { // Include the parent epic
        select: {
          id: true,
          title: true,
        },
      },
      _count: {
        select: {
          children: true,   // Counts tasks
          blocking: true,   // Counts tickets this story blocks
          blockedBy: true,  // Counts tickets this story is blocked by
        },
      },
    },
  });

  // Manually select fields for the client component to ensure serializability
  const serializableStories = stories.map((story: any) => ({
    ...story,
    parent: story.parent ? { id: story.parent.id, title: story.parent.title } : null,
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">Execution Backlog</h1>
                    <p className="text-lg text-gray-500">
                      Prioritized, actionable work items (Leaf Nodes) that are <span className="font-semibold text-blue-600">Agent Ready</span>.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/roadmap" className="inline-block bg-white text-gray-700 border border-gray-300 py-2 px-4 rounded-lg hover:bg-gray-50 font-medium transition shadow-sm">
                        &larr; View Roadmap
                    </Link>
                    <Link href="/" className="inline-block bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium transition shadow-sm">
                        Home
                    </Link>
                </div>
            </div>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
             <div className="grid grid-cols-12 gap-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="col-span-1 text-center">Rank</div>
                <div className="col-span-4">Story Details</div>
                <div className="col-span-2">Parent Epic</div>
                <div className="col-span-2">Dependencies</div>
                <div className="col-span-1 text-center">Est.</div>
                <div className="col-span-2 text-right">Status</div>
             </div>
          </div>
          
          <div className="p-4 bg-gray-50/50">
             {serializableStories.length > 0 ? (
                <StoryList initialStories={serializableStories} />
             ) : (
                <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Backlog is Empty</h3>
                    <p className="text-gray-500 mt-1 max-w-md mx-auto">
                        There are no fully refined, Agent Ready stories available for execution. Use the Refinement Chat on your Epics to prepare work for the agents.
                    </p>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoriesPage;

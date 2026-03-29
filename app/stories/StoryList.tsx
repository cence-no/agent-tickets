'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { updateStoryDetails } from '../actions';

// Define the type for a story object, including the new fields
interface Story {
  id: number;
  title: string;
  rank: number | null;
  estimate: number | null;
  status: string;
  parent: {
    id: number;
    title: string;
  } | null;
  _count: { 
    children: number;
    blocking: number;
    blockedBy: number;
  };
}

// Helper function to get status color
const getStatusColor = (status: string) => {
  switch (status) {
    case 'OPEN':
      return 'bg-blue-100 text-blue-800';
    case 'IN_PROGRESS':
      return 'bg-yellow-100 text-yellow-800';
    case 'DONE':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function StoryList({ initialStories }: { initialStories: Story[] }) {
  const [stories, setStories] = useState(initialStories);
  const [isPending, startTransition] = useTransition();

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, storyId: number) => {
    e.dataTransfer.setData('storyId', storyId.toString());
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    const draggedId = Number(e.dataTransfer.getData('storyId'));
    const draggedStory = stories.find(s => s.id === draggedId);
    if (!draggedStory) return;

    // Remove from old position
    const newStories = stories.filter(s => s.id !== draggedId);
    // Insert at new position
    newStories.splice(targetIndex, 0, draggedStory);
    
    // Update local state immediately for responsiveness
    setStories(newStories);

    // Calculate new rank
    const prevStory = newStories[targetIndex - 1];
    const nextStory = newStories[targetIndex + 1];
    const prevRank = prevStory?.rank ?? 0;
    // If it's the last item, add a larger buffer to avoid floating point issues
    const nextRank = nextStory?.rank ?? (prevRank + 1024); 
    const newRank = (prevRank + nextRank) / 2;

    // Call server action to update the database
    startTransition(async () => {
      await updateStoryDetails(draggedId, { rank: newRank });
    });
  };

  const handleEstimateChange = (storyId: number, newEstimate: string) => {
    const estimateValue = newEstimate ? parseInt(newEstimate, 10) : null;
    
    // Update local state
    setStories(stories.map(s => s.id === storyId ? { ...s, estimate: estimateValue } : s));
    
    // Debounce or save on blur/enter. For simplicity, we save immediately.
    startTransition(async () => {
      await updateStoryDetails(storyId, { estimate: estimateValue });
    });
  };

  return (
    <div 
      className="space-y-3"
      onDragOver={(e) => e.preventDefault()} // Necessary to allow dropping
    >
      {stories.map((story, index) => (
        <div
          key={story.id}
          draggable
          onDragStart={(e) => handleDragStart(e, story.id)}
          onDrop={(e) => handleDrop(e, index)}
          className="grid grid-cols-12 items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing"
        >
          <div className="col-span-1 text-gray-400 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </div>
          <div className="col-span-4">
            <p className="font-medium text-gray-800">{story.title}</p>
          </div>
          <div className="col-span-2 text-sm text-gray-500">
            {story.parent ? (
              <Link href={`/ticket/${story.parent.id}`} className="hover:underline hover:text-blue-600">
                {story.parent.title}
              </Link>
            ) : (
              <span className="text-gray-400 italic">None</span>
            )}
          </div>
          <div className="col-span-2 flex items-center space-x-3 text-xs text-gray-500">
            <span title={`${story._count.blockedBy} stories are blocked by this one`}>
              Blocks: <strong>{story._count.blockedBy}</strong>
            </span>
            <span title={`This story is blocked by ${story._count.blocking} other stories`}>
              Blocked by: <strong>{story._count.blocking}</strong>
            </span>
          </div>
          <div className="col-span-1">
             <input 
               type="number"
               value={story.estimate ?? ''}
               onChange={(e) => handleEstimateChange(story.id, e.target.value)}
               placeholder="-"
               className="w-16 p-2 border rounded-md text-center bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500"
             />
          </div>
          <div className="col-span-2 text-right">
             <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(story.status)}`}>
               {story.status}
             </span>
          </div>
        </div>
      ))}
    </div>
  );
}

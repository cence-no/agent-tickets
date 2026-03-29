import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function MarkdownViewer({ content, className = '' }: { content: string; className?: string }) {
  return (
    <div className={`prose prose-sm max-w-none text-gray-800 break-words ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

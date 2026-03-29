'use client';

import { useFormStatus } from 'react-dom';

export function SubmitButton({ 
  children, 
  className = '', 
  loadingText,
  disabled = false
}: { 
  children: React.ReactNode; 
  className?: string; 
  loadingText?: React.ReactNode;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button 
      type="submit" 
      disabled={disabled || pending} 
      className={`${className} ${pending ? 'opacity-70 cursor-not-allowed' : ''} transition`}
    >
      {pending ? (loadingText || children) : children}
    </button>
  );
}

import React from 'react';
import { Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-136px)] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-[#E8EDE5] flex items-center justify-center text-[#94A78D] mb-4">
        <Leaf size={32} />
      </div>
      <h1 className="text-2xl font-serif italic text-[#6B5D52] mb-2">Lost in the Woods</h1>
      <p className="text-[#8C7A6B] max-w-[260px]">
        This part of the garden hasn't grown yet. Let's return to the oasis.
      </p>
    </div>
  );
}
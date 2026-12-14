import React from 'react';

export default function SkeletonCard({ variante = 'simples' }: { variante?: 'simples' | 'detalhado' }) {
  const sizeClass = variante === 'detalhado' ? 'w-[360px] h-[320px] p-6' : 'w-[300px] h-[300px] p-4';

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} bg-white rounded-xl shadow border border-zinc-200 animate-pulse flex flex-col justify-between flex-shrink-0`}
    >
      <div>
        {variante === 'simples' && <div className="w-full h-36 bg-gray-200 rounded-md mb-3" />}
        <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
        {variante === 'detalhado' && (
          <div className="space-y-2 mt-4">
            <div className="h-3 bg-gray-200 rounded w-full" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
            <div className="h-3 bg-gray-200 rounded w-4/6" />
          </div>
        )}
      </div>
      <div className="h-8 bg-gray-200 rounded-xl w-32 mx-auto" />
    </div>
  );
}

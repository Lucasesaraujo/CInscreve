import React from 'react';

export default function SkeletonCard({ variante = 'simples' }: { variante?: 'simples' | 'detalhado' }) {
  const sizeClass =
    variante === 'detalhado'
      ? 'w-[320px] sm:w-[360px] h-[330px] p-6'
      : 'w-full max-w-[320px] min-w-[280px] h-[340px] p-4';

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} bg-white rounded-2xl shadow-sm border border-border-subtle animate-pulse flex flex-col justify-between flex-shrink-0`}
    >
      <div>
        {variante === 'simples' && <div className="w-full h-36 bg-slate-200 rounded-xl mb-3" />}
        <div className="h-5 bg-slate-200 rounded w-3/4 mb-2" />
        <div className="h-4 bg-slate-200 rounded w-1/2 mb-4" />
        {variante === 'detalhado' && (
          <div className="space-y-2 mt-4">
            <div className="h-3 bg-slate-200 rounded w-full" />
            <div className="h-3 bg-slate-200 rounded w-5/6" />
            <div className="h-3 bg-slate-200 rounded w-4/6" />
          </div>
        )}
      </div>
      <div className="h-7 bg-slate-200 rounded-full w-28" />
    </div>
  );
}

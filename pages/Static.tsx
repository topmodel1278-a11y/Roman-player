
import React from 'react';

export const StaticPage = ({ title, content }: { title: string, content: string }) => (
  <div className="mx-auto max-w-4xl px-4 py-12 text-gray-300">
    <h1 className="mb-8 text-3xl font-bold text-white">{title}</h1>
    <div className="space-y-4 whitespace-pre-wrap rounded-xl bg-surface p-8 leading-relaxed shadow-lg">
      {content}
    </div>
  </div>
);

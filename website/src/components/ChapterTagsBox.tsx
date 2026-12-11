import React from 'react';
import { Chip } from '@heroui/react';

interface ChapterTagsBoxProps {
  chapters: string[];
  onRemove: (chapter: string) => void;
}

export const ChapterTagsBox: React.FC<ChapterTagsBoxProps> = ({ chapters, onRemove }) => {
  return (
    <div className="min-h-[46px] rounded-[14px] border border-dashed border-slate-300/70 bg-slate-50/60 p-3">
      {chapters.length === 0 ? (
        <p className="text-[13px] italic text-slate-400">Chưa chọn chương nào…</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {chapters.map((chapter) => (
            <Chip key={chapter} variant="soft" className="bg-blue-50 text-blue-700 border border-blue-200">
              <span className="flex items-center gap-2">
                {chapter}
                <button type="button" onClick={() => onRemove(chapter)} className="text-blue-600/80 hover:text-blue-700">
                  x
                </button>
              </span>
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
};


"use client";
import React, { useState, useRef, useEffect } from 'react';

export default function RectaV01() {
  const [mainline, setMainline] = useState<any[]>([]);
  const [sideCells, setSideCells] = useState<any>({});
  const [viewMode, setViewMode] = useState<'main' | 'side'>('main');
  const [viewingSideParentId, setViewingSideParentId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMainline(Array(300).fill(null).map((_, i) => ({ index: i, cell: null })));
  }, []);

  const handleMainUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string;
      const id = `${Date.now()}`;
      setMainline(prev => {
        const updated = [...prev];
        let targetIndex = updated.findIndex(s => !s.cell);
        if (targetIndex === -1) targetIndex = 0;
        updated[targetIndex] = { index: targetIndex, cell: { id, imageUrl } };
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !viewingSideParentId) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string;
      const id = `${Date.now()}`;
      setSideCells((prev: any) => ({
        ...prev,
        [viewingSideParentId as string]: [
          ...((prev as any)[viewingSideParentId as string] || []),
          { id, imageUrl }
        ]
      }));
    };
    reader.readAsDataURL(file)
  };

  const currentSideCells = viewingSideParentId ? (sideCells[viewingSideParentId] || []) : [];
  const mainParentCell = mainline.find(s => s.cell?.id === viewingSideParentId)?.cell;

  return (
    <div className="min-h-screen bg-white text-black font-mono">
      {/* Header */}
      <div className="p-2 border-b border-zinc-100 sticky top-0 z-50 bg-white/90 backdrop-blur">
        <div className="max-w-xl mx-auto flex justify-between px-2">
          <span className="text-[10px] tracking-widest text-zinc-400">v0.1</span>
        </div>
      </div>

      <div className="max-w-xl mx-auto">
        {viewMode === 'main' ? (
          <div className="flex flex-col gap-8 py-6 px-4">
            {mainline.filter(s => s.cell).map((slot) => (
              <div key={slot.cell.id} className="relative group">
                {/* 12pxの角丸を適用 */}
                <div className="aspect-square bg-zinc-50 overflow-hidden border border-zinc-100 rounded-[12px]">
                  <img src={slot.cell.imageUrl} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setViewingSideParentId(slot.cell.id); setViewMode('side'); }}
                    className="absolute bottom-4 right-4 bg-black text-white w-8 h-8 flex items-center justify-center text-xs font-bold rounded-full active:scale-90 transition-transform shadow-sm"
                  >
                    →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 px-4">
            <button onClick={() => setViewMode('main')} className="mb-6 text-xs text-zinc-400 hover:text-black px-2 py-1 transition-colors">
              ←
            </button>
            <div className="overflow-x-auto pb-6 no-scrollbar">
              <div className="flex gap-4">
                {mainParentCell && (
                  <div className="flex-shrink-0 w-80 h-80 border border-zinc-100 bg-zinc-50 rounded-[12px] overflow-hidden">
                    <img src={mainParentCell.imageUrl} className="w-full h-full object-cover" />
                  </div>
                )}
                {currentSideCells.map((cell: any) => (
                  <div key={cell.id} className="flex-shrink-0 w-80 h-80 border border-zinc-100 bg-zinc-50 rounded-[12px] overflow-hidden">
                    <img src={cell.imageUrl} className="w-full h-full object-cover" />
                  </div>
                ))}
                <button 
                  onClick={() => sideInputRef.current?.click()}
                  className="flex-shrink-0 w-80 h-80 border border-dashed border-zinc-200 flex items-center justify-center hover:bg-zinc-50 active:scale-95 transition-transform rounded-[12px]"
                >
                  <span className="text-xl text-zinc-300">+</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {viewMode === 'main' && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center text-xl shadow-xl active:scale-90 transition-transform"
          >
            +
          </button>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleMainUpload} className="hidden" />
      <input ref={sideInputRef} type="file" accept="image/*" onChange={handleSideUpload} className="hidden" />

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        body { margin: 0; padding: 0; background: white; }
      `}</style>
    </div>
  );
}
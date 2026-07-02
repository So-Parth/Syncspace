import React, { useState, useEffect } from 'react';
import { getDocs, saveDoc, deleteDoc } from '../services/store';
import type { Doc } from '../services/store';
import { Plus, Trash2, FileText } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export const DocsView = ({ projectId }: { projectId: string }) => {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = getDocs(projectId);
    setDocs(loaded);
    // Auto-select first doc so the editor isn't blank
    if (loaded.length > 0 && !activeDocId) {
      setActiveDocId(loaded[0].id);
    }
  }, [projectId]);

  const handleCreateDoc = () => {
    const newDoc: Doc = {
      id: uuidv4(),
      projectId,
      title: 'Untitled Document',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    saveDoc(newDoc);
    setDocs(getDocs(projectId));
    setActiveDocId(newDoc.id);
  };

  const handleDeleteDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this document?')) return;
    deleteDoc(id);
    setDocs(getDocs(projectId));
    if (activeDocId === id) setActiveDocId(null);
  };

  const activeDoc = docs.find(d => d.id === activeDocId);

  const updateDoc = (field: keyof Doc, value: string) => {
    if (!activeDoc) return;
    const updated = { ...activeDoc, [field]: value, updatedAt: Date.now() };
    saveDoc(updated);
    setDocs(getDocs(projectId));
  };

  return (
    <div className="flex h-full min-h-[500px]">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-semibold text-gray-700">Documents</h3>
          <button 
            onClick={handleCreateDoc}
            className="p-1 hover:bg-gray-100 rounded text-gray-500"
          >
            <Plus size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {docs.length === 0 && (
            <p className="text-sm text-gray-400 p-2 text-center mt-4">No documents yet.</p>
          )}
          {docs.map(doc => (
            <div 
              key={doc.id}
              onClick={() => setActiveDocId(doc.id)}
              className={`group flex items-center justify-between p-2 rounded-md cursor-pointer text-sm ${activeDocId === doc.id ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileText size={16} className="shrink-0 text-gray-400" />
                <span className="truncate">{doc.title}</span>
              </div>
              <button 
                onClick={(e) => handleDeleteDoc(doc.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-red-500 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Main */}
      <div className="flex-1 bg-white overflow-y-auto">
        {activeDoc ? (
          <div className="max-w-3xl mx-auto p-8 lg:p-12">
            <input
              type="text"
              value={activeDoc.title}
              onChange={(e) => updateDoc('title', e.target.value)}
              className="w-full text-4xl font-bold text-gray-900 mb-8 outline-none placeholder-gray-300 bg-transparent"
              placeholder="Document Title"
            />
            <textarea
              value={activeDoc.content}
              onChange={(e) => updateDoc('content', e.target.value)}
              className="w-full min-h-[400px] text-gray-700 leading-relaxed outline-none resize-none placeholder-gray-400 bg-transparent text-[15px]"
              placeholder="Start typing..."
            />
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <FileText size={48} className="mb-4 opacity-20" />
            <p>Select a document or create a new one</p>
          </div>
        )}
      </div>
    </div>
  );
}

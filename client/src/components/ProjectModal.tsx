import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Project } from './Kanban/types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: Partial<Project>) => void;
  initialData?: Project | null;
  mode: 'create' | 'edit';
}

const nameIdeas = [
  { name: 'Aurora Engine', tag: 'Creative' },
  { name: 'Quantum Hub', tag: 'Technical' },
  { name: 'Titan Analytics', tag: 'Business' },
  { name: 'Apex Design System', tag: 'Design' },
  { name: 'SwiftLaunch MVP', tag: 'Product' },
  { name: 'Ignite Studio', tag: 'Marketing' },
  { name: 'Hyperion DB', tag: 'Infrastructure' },
  { name: 'Vortex Protocol', tag: 'Security' },
  { name: 'Nebula Ops', tag: 'Cloud' },
  { name: 'Sphere UI', tag: 'Frontend' }
];

const workspaceIcons = [
  { symbol: 'rocket_launch', label: 'Launch', color: 'bg-rose-100 text-rose-600 border-rose-400' },
  { symbol: 'campaign', label: 'Marketing', color: 'bg-emerald-100 text-emerald-600 border-emerald-400' },
  { symbol: 'terminal', label: 'Dev', color: 'bg-purple-100 text-purple-600 border-purple-400' },
  { symbol: 'palette', label: 'Design', color: 'bg-amber-100 text-amber-600 border-amber-400' },
  { symbol: 'shopping_cart', label: 'Store', color: 'bg-blue-100 text-blue-600 border-blue-400' },
  { symbol: 'bubble_chart', label: 'Data', color: 'bg-teal-100 text-teal-600 border-teal-400' },
];

export const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, initialData, mode }) => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [aiPrompt, setAiPrompt] = useState('');
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'not_started' | 'in_progress' | 'done' | 'on_hold'>('not_started');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [health, setHealth] = useState<'stable' | 'at_risk' | 'delayed'>('stable');
  const [dueDate, setDueDate] = useState('');
  const [progress, setProgress] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState('blank');
  const [selectedIcon, setSelectedIcon] = useState('rocket_launch');
  const [isLaunching, setIsLaunching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title || '');
        setDescription(initialData.description || '');
        setStatus(initialData.status || 'not_started');
        setPriority((initialData as any).priority || 'medium');
        setHealth((initialData as any).health || 'stable');
        setDueDate(initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '');
        setProgress((initialData as any).progress || 0);
        setSelectedTemplate('blank');
        setStep(1);
      } else {
        setTitle('');
        setDescription('');
        setStatus('not_started');
        setPriority('medium');
        setHealth('stable');
        setDueDate('');
        setProgress(0);
        setSelectedTemplate('blank');
        setSelectedIcon('rocket_launch');
        setStep(1);
      }
      setIsLaunching(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const suggestRandomName = () => {
    const randomIndex = Math.floor(Math.random() * nameIdeas.length);
    const idea = nameIdeas[randomIndex];
    if (idea) {
      setTitle(idea.name);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() && selectedTemplate !== 'ai_generate') return;

    if (mode === 'create') {
      setIsLaunching(true);
      // Wait for a dramatic launching sequence animation
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    if (mode === 'create' && selectedTemplate === 'ai_generate') {
      // Just create an empty project for now
      onSave({
        title: title.trim() || 'AI Generated board',
        description: description.trim(),
        icon: selectedIcon,
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      return;
    }
    
    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      // @ts-ignore
      priority,
      // @ts-ignore
      health,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      progress,
      // @ts-ignore
      template: selectedTemplate,
      icon: selectedIcon
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300">
      
      {/* Visual Animation Keyframes Injector */}
      <style>{`
        @keyframes modalEnter {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes floatEffect {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes pulseBorder {
          0%, 100% { border-color: #000000; }
          50% { border-color: #b42c76; }
        }
        @keyframes shakeSlow {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(1deg); }
          75% { transform: rotate(-1deg); }
        }
        @keyframes rocketIgnition {
          0% { transform: translateY(0px) scale(1); }
          30% { transform: translateY(4px) scale(0.95); }
          100% { transform: translateY(-100px) scale(0.8); opacity: 0; }
        }
        .animate-modal-enter {
          animation: modalEnter 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .animate-float {
          animation: floatEffect 3s ease-in-out infinite;
        }
        .animate-shake {
          animation: shakeSlow 4s ease-in-out infinite;
        }
        .animate-launch-rocket {
          animation: rocketIgnition 0.8s cubic-bezier(0.47, 0, 0.745, 0.715) forwards;
        }
      `}</style>

      {/* Main Container */}
      <div 
        className="bg-white w-full max-w-4xl rounded-neo-xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh] overflow-hidden relative z-10 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress header for interactive wizard in Create mode */}
        {mode === 'create' && (
          <div className="bg-slate-50 border-b-2 border-black flex items-center">
            <div 
              style={{ width: `${(step / 3) * 100}%` }}
              className="h-2 bg-[#b42c76] transition-all duration-300 border-r-2 border-black"
            ></div>
          </div>
        )}

        {/* Modal Header */}
        <div className="px-6 py-4 border-b-4 border-black bg-white flex justify-between items-center relative overflow-hidden z-10">
          <div className="absolute top-0 right-1/4 w-32 h-32 bg-amber-100 rounded-full mix-blend-multiply filter blur-xl opacity-30 pointer-events-none animate-float"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#b42c76] rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center text-white">
              <span className="material-symbols-outlined font-extrabold text-sm">
                {mode === 'create' ? 'rocket_launch' : 'edit_square'}
              </span>
            </div>
            <div>
              <h1 className="font-headline font-black text-2xl tracking-tight text-black uppercase italic leading-none">
                {mode === 'create' ? 'Project Launchpad' : 'Tune Project Matrix'}
              </h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">
                {mode === 'create' ? `Step ${step} of 3: ${step === 1 ? 'Configure Blueprint' : step === 2 ? 'Select Canvas Structure' : 'Set Core Parameters'}` : 'Configure project attributes, timelines, and progress stats.'}
              </p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center border-2 border-black rounded-xl hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all bg-slate-100 text-black shadow-[1px_1px_0px_rgba(0,0,0,1)]"
          >
            <span className="material-symbols-outlined font-black text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          
          {/* CREATE MODE: MULTI-STEP WIZARD */}
          {mode === 'create' ? (
            <div>
              {/* STEP 1: IDENTITY & INFORMATION */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-amber-50 border-2 border-black rounded-xl p-4 shadow-[3px_3px_0px_rgba(0,0,0,1)] flex items-start gap-3">
                    <span className="material-symbols-outlined text-amber-500 text-2xl shrink-0 mt-0.5 animate-bounce">lightbulb</span>
                    <div>
                      <h4 className="font-headline font-black text-xs uppercase tracking-wider text-black">Pro Workspace Tip</h4>
                      <p className="text-xs text-slate-600 font-bold mt-1 leading-[1.4]">
                        Give your project an elegant, punchy codename. Use the suggest tool if you want an automated, high-impact branding suggestion!
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Project Identity */}
                    <div className="md:col-span-7 space-y-5">
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <label className="font-headline font-black text-xs uppercase tracking-widest text-slate-600">Project Name</label>
                          <button 
                            type="button" 
                            onClick={suggestRandomName}
                            className="text-[10px] font-black uppercase tracking-wider text-[#b42c76] hover:underline flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-xs">auto_awesome</span> Codename Idea
                          </button>
                        </div>
                        <input 
                          className="bg-white text-black border-2 border-black rounded-xl px-4 py-3 font-body text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#b42c76] focus:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all" 
                          placeholder="e.g. Apollo Client, Aurora Engine..." 
                          type="text" id="project-name-input" name="projectName"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="project-description-input" className="font-headline font-black text-xs uppercase tracking-widest text-slate-600">Project Target Description</label>
                        <textarea 
                          id="project-description-input"
                          name="projectDescription"
                          className="bg-white text-black border-2 border-black rounded-xl px-4 py-3 font-body text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#b42c76] focus:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all resize-none" 
                          placeholder="Outline the scope, ultimate core objectives, and target outcomes..." 
                          rows={4}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Icon Selection Card */}
                    <div className="md:col-span-5 flex flex-col gap-4 bg-white border-2 border-black rounded-xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <label className="font-headline font-black text-xs uppercase tracking-widest text-slate-600">Project Visual Badge</label>
                      <p className="text-[10px] text-slate-500 font-bold leading-normal">Pick a unique visual marker representing this project cycle across pages.</p>
                      
                      <div className="grid grid-cols-3 gap-2.5 mt-2">
                        {workspaceIcons.map((item) => (
                          <button
                            key={item.symbol}
                            type="button"
                            onClick={() => setSelectedIcon(item.symbol)}
                            className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${selectedIcon === item.symbol ? `${item.color} border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5` : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-black/40'}`}
                          >
                            <span className="material-symbols-outlined font-extrabold text-lg" style={{fontVariationSettings: "'FILL' 1"}}>{item.symbol}</span>
                            <span className="text-[9px] font-black uppercase tracking-wider">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CANVAS STRUCTURE (TEMPLATES) */}
              {step === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <div className="text-center max-w-md mx-auto mb-4">
                    <h3 className="font-headline font-black text-lg text-black uppercase">Choose Project Architecture</h3>
                    <p className="text-xs text-slate-500 font-bold mt-1">Select an active canvas to auto-scaffold starter tasks, priorities, and guides.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Blank Canvas */}
                    <div 
                      onClick={() => setSelectedTemplate('blank')}
                      className={`bg-white border-2 border-black rounded-xl p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all relative overflow-hidden group h-36 ${selectedTemplate === 'blank' ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1 bg-amber-50/50' : 'opacity-80'}`}
                    >
                      <div className="absolute inset-0 bg-transparent neo-grid opacity-20 z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex justify-between items-center">
                          <div className="w-9 h-9 bg-slate-100 border-2 border-black rounded-lg flex items-center justify-center shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <span className="material-symbols-outlined text-black text-sm">check_box_outline_blank</span>
                          </div>
                          {selectedTemplate === 'blank' && <span className="bg-[#b42c76] text-white px-2 py-0.5 text-[8px] uppercase tracking-wider font-extrabold border border-black rounded-full shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">Selected</span>}
                        </div>
                        <div>
                          <h3 className="font-headline font-black text-base text-black group-hover:text-[#b42c76] transition-colors leading-tight">Blank Canvas</h3>
                          <p className="font-body text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Squeaky clean layout to build any custom workflow.</p>
                        </div>
                      </div>
                    </div>

                    {/* Kanban Board */}
                    <div 
                      onClick={() => setSelectedTemplate('kanban')}
                      className={`bg-white border-2 border-black rounded-xl p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all relative overflow-hidden group h-36 ${selectedTemplate === 'kanban' ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1 bg-amber-50/50' : 'opacity-80'}`}
                    >
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex justify-between items-center">
                          <div className="w-9 h-9 bg-blue-50 border-2 border-black rounded-lg flex items-center justify-center shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <span className="material-symbols-outlined text-blue-600 text-sm">view_kanban</span>
                          </div>
                          {selectedTemplate === 'kanban' && <span className="bg-blue-600 text-white px-2 py-0.5 text-[8px] uppercase tracking-wider font-extrabold border border-black rounded-full shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">Selected</span>}
                        </div>
                        <div>
                          <h3 className="font-headline font-black text-base text-black group-hover:text-[#b42c76] transition-colors leading-tight">Agile Kanban Board</h3>
                          <p className="font-body text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">To Do ➔ In Progress ➔ Done pipeline structure.</p>
                        </div>
                      </div>
                    </div>

                    {/* Roadmap */}
                    <div 
                      onClick={() => setSelectedTemplate('roadmap')}
                      className={`bg-white border-2 border-black rounded-xl p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all relative overflow-hidden group h-36 ${selectedTemplate === 'roadmap' ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1 bg-amber-50/50' : 'opacity-80'}`}
                    >
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex justify-between items-center">
                          <div className="w-9 h-9 bg-emerald-50 border-2 border-black rounded-lg flex items-center justify-center shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <span className="material-symbols-outlined text-emerald-600 text-sm">map</span>
                          </div>
                          {selectedTemplate === 'roadmap' && <span className="bg-emerald-600 text-white px-2 py-0.5 text-[8px] uppercase tracking-wider font-extrabold border border-black rounded-full shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">Selected</span>}
                        </div>
                        <div>
                          <h3 className="font-headline font-black text-base text-black group-hover:text-[#b42c76] transition-colors leading-tight">Product Roadmap</h3>
                          <p className="font-body text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Backlog ➔ Dev ➔ Execution ➔ Shipped pipeline.</p>
                        </div>
                      </div>
                    </div>

                    {/* Brainstorming */}
                    <div 
                      onClick={() => setSelectedTemplate('brainstorm')}
                      className={`bg-white border-2 border-black rounded-xl p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all relative overflow-hidden group h-36 ${selectedTemplate === 'brainstorm' ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1 bg-amber-50/50' : 'opacity-80'}`}
                    >
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex justify-between items-center">
                          <div className="w-9 h-9 bg-purple-50 border-2 border-black rounded-lg flex items-center justify-center shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <span className="material-symbols-outlined text-purple-600 text-sm">lightbulb</span>
                          </div>
                          {selectedTemplate === 'brainstorm' && <span className="bg-purple-600 text-white px-2 py-0.5 text-[8px] uppercase tracking-wider font-extrabold border border-black rounded-full shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">Selected</span>}
                        </div>
                        <div>
                          <h3 className="font-headline font-black text-base text-black group-hover:text-[#b42c76] transition-colors leading-tight">Interactive Brainstorming</h3>
                          <p className="font-body text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Fast idea collection, sticky notes, and sandbox reviews.</p>
                        </div>
                      </div>
                    </div>

                    {/* AI Generated Board */}
                    <div 
                      onClick={() => setSelectedTemplate('ai_generate')}
                      className={`bg-white border-2 border-black rounded-xl p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all relative overflow-hidden group h-36 ${selectedTemplate === 'ai_generate' ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1 bg-[#fbf5ff] border-[#b42c76]' : 'opacity-80'}`}
                    >
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex justify-between items-center">
                          <div className="w-9 h-9 bg-purple-100 border-2 border-[#b42c76] rounded-lg flex items-center justify-center shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <span className="material-symbols-outlined text-[#b42c76] text-sm animate-pulse">auto_awesome</span>
                          </div>
                          {selectedTemplate === 'ai_generate' && <span className="bg-[#b42c76] text-white px-2 py-0.5 text-[8px] uppercase tracking-wider font-extrabold border border-black rounded-full shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">Selected</span>}
                        </div>
                        <div>
                          <h3 className="font-headline font-black text-base text-black group-hover:text-[#b42c76] transition-colors leading-tight">AI Co-pilot Planner</h3>
                          <p className="font-body text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">AI builds tasks and starter plans from a prompt.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedTemplate === 'ai_generate' && (
                    <div className="bg-purple-50 border-2 border-black rounded-xl p-4 shadow-[3px_3px_0px_rgba(0,0,0,1)] space-y-2.5 mt-3 animate-fade-in animate-modal-enter">
                      <label className="font-headline font-black text-xs uppercase tracking-widest text-[#b42c76] flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm font-black">auto_awesome</span>
                        What project are you planning to organize? Describe it to AI:
                      </label>
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="e.g. Develop a mobile-friendly recipe catalog with recipe categorization, shopping lists, and user social reviews..."
                        className="w-full text-black bg-white border-2 border-black rounded-xl p-3 font-body text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#b42c76] transition-all resize-none shadow-inner"
                        rows={3}
                      />
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-relaxed">
                        * Note: Selecting this template will call the Gemini model to dynamically craft custom project details and seed tasks.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: MILESTONE timelines & priority config */}
              {step === 3 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Timeline details */}
                    <div className="space-y-4 bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                      <h4 className="font-headline font-black text-sm text-black uppercase italic border-b-2 border-dashed border-slate-100 pb-2 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-black font-black text-base">schedule</span> Timeline & Velocity
                      </h4>
                      
                      <div className="flex flex-col gap-2">
                        <label htmlFor="project-due-date" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Target Project Due Date</label>
                        <input 
                          type="date" 
                          id="project-due-date"
                          name="dueDate"
                          value={dueDate} 
                          onChange={(e) => setDueDate(e.target.value)} 
                          className="w-full border-2 border-black rounded-xl px-3 py-2.5 text-sm bg-slate-50 font-bold focus:outline-none focus:ring-2 focus:ring-[#b42c76]" 
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="project-progress-calibration" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Initial Progress Calibration</label>
                        <div className="flex items-center gap-4 mt-1">
                          <input 
                            type="range" 
                            id="project-progress-calibration"
                            name="progressCalibration"
                            min="0" 
                            max="100" 
                            value={progress} 
                            onChange={(e) => setProgress(Number(e.target.value))} 
                            className="flex-1 accent-[#b42c76] cursor-pointer"
                          />
                          <span className="font-headline font-black text-sm text-black border-2 border-black rounded bg-amber-100 px-2 py-0.5 shadow-[1px_1px_0px_rgba(0,0,0,1)] w-12 text-center">{progress}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Parameters (Status, Priority, Health) */}
                    <div className="space-y-4 bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                      <h4 className="font-headline font-black text-sm text-black uppercase italic border-b-2 border-dashed border-slate-100 pb-2 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-black font-black text-base">tune</span> Parameters Matrix
                      </h4>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="project-launch-state" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Launch State</label>
                          <select 
                            id="project-launch-state"
                            name="launchState"
                            value={status} 
                            onChange={(e) => setStatus(e.target.value as 'not_started' | 'in_progress' | 'done' | 'on_hold')} 
                            className="w-full border-2 border-black rounded-xl px-2 py-2 text-xs bg-slate-50 font-bold focus:outline-none"
                          >
                            <option value="not_started">Planning Cycle</option>
                            <option value="in_progress">Active Pilot</option>
                            <option value="on_hold">Review Gate</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="project-priority-tier" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Priority Tier</label>
                          <select 
                            id="project-priority-tier"
                            name="priorityTier"
                            value={priority} 
                            onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high' | 'urgent')} 
                            className="w-full border-2 border-black rounded-xl px-2 py-2 text-xs bg-slate-50 font-bold focus:outline-none"
                          >
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Tier</option>
                            <option value="high">High Velocity</option>
                            <option value="urgent">Urgent Fire</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Project Health Status</label>
                        <div className="grid grid-cols-3 gap-2 mt-1">
                          {[
                            { value: 'stable', label: 'Stable', color: 'bg-emerald-500' },
                            { value: 'at_risk', label: 'Monitor', color: 'bg-amber-400' },
                            { value: 'delayed', label: 'Delayed', color: 'bg-rose-500' }
                          ].map((hOpt) => (
                            <button
                              key={hOpt.value}
                              type="button"
                              onClick={() => setHealth(hOpt.value as 'stable' | 'at_risk' | 'delayed')}
                              className={`py-2 px-1 rounded-xl border-2 font-headline font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${health === hOpt.value ? 'border-black bg-slate-100 shadow-[2px_2px_0px_rgba(0,0,0,1)] -translate-y-0.5' : 'border-slate-200 text-slate-400 hover:border-black/30 bg-white'}`}
                            >
                              <div className={`w-2.5 h-2.5 rounded-full border border-black ${hOpt.color}`}></div>
                              {hOpt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dramatic custom Launcher simulator during Launch step */}
                  {isLaunching && (
                    <div className="absolute inset-0 z-40 bg-white flex flex-col items-center justify-center p-6 animate-pulse">
                      <span className="material-symbols-outlined text-6xl text-[#b42c76] mb-3 animate-launch-rocket" style={{fontVariationSettings: "'FILL' 1"}}>rocket_launch</span>
                      <h3 className="font-headline font-black text-2xl uppercase italic text-black animate-bounce">Igniting Thrusters...</h3>
                      <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-widest">Constructing Workspace Columns & Scaffolds</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            
            /* EDITING MODE: STREAMLINED PROJECT TUNING DASHBOARD */
            <div className="space-y-6 animate-fade-in text-black">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Core parameters */}
                <div className="space-y-4 bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                  <h4 className="font-headline font-black text-sm text-black uppercase italic border-b-2 border-dashed border-slate-100 pb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-black font-black text-base">edit_note</span> Core Identity
                  </h4>

                  <div className="flex flex-col gap-2">
                    <label className="font-headline font-black text-xs uppercase tracking-widest text-slate-600">Project Name</label>
                    <input 
                      id="edit-project-name" name="projectName" className="bg-slate-50 text-black border-2 border-black rounded-xl px-4 py-2.5 font-body text-sm font-semibold focus:outline-none" 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="edit-project-description" className="font-headline font-black text-xs uppercase tracking-widest text-slate-600">Project Mission Description</label>
                    <textarea 
                      id="edit-project-description"
                      name="projectDescription"
                      className="bg-slate-50 text-black border-2 border-black rounded-xl px-4 py-3 font-body text-xs font-bold focus:outline-none resize-none" 
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                {/* Status, Priority, timelines & progress */}
                <div className="space-y-4 bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                  <h4 className="font-headline font-black text-sm text-black uppercase italic border-b-2 border-dashed border-slate-100 pb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-black font-black text-base">query_stats</span> Matrix Controls
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="edit-project-status" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Current Status</label>
                      <select 
                        id="edit-project-status"
                        name="editStatus"
                        value={status} 
                        onChange={(e) => setStatus(e.target.value as 'not_started' | 'in_progress' | 'done' | 'on_hold')} 
                        className="w-full border-2 border-black rounded-xl px-2 py-2 text-xs bg-slate-50 font-bold focus:outline-none"
                      >
                        <option value="not_started">Planning Phase</option>
                        <option value="in_progress">Active Dev</option>
                        <option value="on_hold">Review Gate</option>
                        <option value="done">Completed ✅</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="edit-project-priority" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Priority Rank</label>
                      <select 
                        id="edit-project-priority"
                        name="editPriority"
                        value={priority} 
                        onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high' | 'urgent')} 
                        className="w-full border-2 border-black rounded-xl px-2 py-2 text-xs bg-slate-50 font-bold focus:outline-none"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium</option>
                        <option value="high">High Velocity</option>
                        <option value="urgent">Urgent Fire</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="edit-project-due-date" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Deadlines</label>
                      <input 
                        type="date" 
                        id="edit-project-due-date"
                        name="editDueDate"
                        value={dueDate} 
                        onChange={(e) => setDueDate(e.target.value)} 
                        className="w-full border-2 border-black rounded-xl px-2 py-1.5 text-xs bg-slate-50 font-bold focus:outline-none" 
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="edit-project-health" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Project Health</label>
                      <select 
                        id="edit-project-health"
                        name="editHealth"
                        value={health} 
                        onChange={(e) => setHealth(e.target.value as 'stable' | 'at_risk' | 'delayed')} 
                        className="w-full border-2 border-black rounded-xl px-2 py-1.5 text-xs bg-slate-50 font-bold focus:outline-none"
                      >
                        <option value="stable">Stable / Healthy</option>
                        <option value="at_risk">At Risk / Alert</option>
                        <option value="delayed">Blocked / Delayed</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-dashed border-slate-100">
                    <label htmlFor="edit-project-progress" className="font-label font-bold text-[10px] uppercase tracking-widest text-slate-500">Progress Track</label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="range" 
                        id="edit-project-progress"
                        name="editProgress"
                        min="0" 
                        max="100" 
                        value={progress} 
                        onChange={(e) => setProgress(Number(e.target.value))} 
                        className="flex-1 accent-[#b42c76] cursor-pointer"
                      />
                      <span className="font-headline font-black text-xs text-black border-2 border-black rounded bg-amber-100 px-2 py-0.5 shadow-[1px_1px_0px_rgba(0,0,0,1)] w-12 text-center">{progress}%</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Modal Footer (Controls workflow steps dynamically) */}
        <div className="px-6 py-4 border-t-4 border-black bg-white flex justify-between items-center relative z-20">
          <div>
            {mode === 'create' && step > 1 && (
              <button 
                type="button" 
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 border-2 border-black rounded-xl bg-slate-100 font-headline font-extrabold text-xs uppercase tracking-wider text-black hover:-translate-y-0.5 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all"
              >
                Back Left
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-slate-500 hover:text-black font-headline font-extrabold text-xs uppercase tracking-wider transition-all"
            >
              Cancel
            </button>

            {mode === 'create' && step < 3 ? (
              <button 
                type="button" 
                onClick={() => {
                  if (step === 1 && !title.trim()) {
                    alert("Please provide an iconic project name first.");
                    return;
                  }
                  setStep(step + 1);
                }}
                className="px-6 py-2 bg-black text-white hover:bg-[#b42c76] border-2 border-black rounded-xl font-headline font-extrabold text-xs uppercase tracking-wider shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4.5px_4.5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-1.5"
              >
                Continue <span className="material-symbols-outlined text-xs font-extrabold">arrow_forward</span>
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleSubmit}
                disabled={!title.trim() || isLaunching}
                className="px-8 py-2.5 bg-[#b42c76] text-white border-2 border-black rounded-xl font-headline font-extrabold text-xs uppercase tracking-widest shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4.5px_4.5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[16px] font-extrabold">rocket_launch</span>
                {mode === 'create' ? 'Launch Project Board' : 'Save Modifications'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

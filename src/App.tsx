/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Sparkles, 
  Bell, 
  Settings, 
  Plus, 
  Mic, 
  Search, 
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  Star,
  Flame,
  Diamond,
  Zap,
  Target,
  Calendar,
  Layers,
  MoreVertical,
  X,
  MessageSquare,
  Save,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { db, type Section, type Entry, getInitialSections } from './lib/db';
import { GlassCard, Button, cn } from './components/Shared';
import { askNexus, suggestColumns } from './lib/gemini';
import { SectionBuilder } from './components/SectionBuilder';

// --- Add/Edit Entry Screen ---
const AddEntryView = ({ sectionId, onSave, onCancel }: { sectionId: string, onSave: () => void, onCancel: () => void }) => {
  const section = useLiveQuery(() => db.sections.get(Number(sectionId)), [sectionId]);
  const [data, setData] = useState<Record<string, any>>({});
  const [tags, setTags] = useState<string[]>([]);
  const [isVip, setIsVip] = useState(false);

  if (!section) return null;

  const handleSave = async () => {
    const entry: Entry = {
      sectionId,
      data,
      tags: isVip ? [...tags, 'VIP'] : tags,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      highlight: isVip ? { type: 'vip', note: 'Priority status' } : undefined,
    };
    await db.entries.add(entry);
    onSave();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-nexus-bg overflow-y-auto pb-20">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="heading-display text-3xl">Forge Entry</h2>
          <Button variant="ghost" onClick={onCancel} className="p-2"><X /></Button>
        </div>

        <div className="space-y-6">
          <GlassCard className="space-y-6">
            {section.columns.map(col => (
              <div key={col.id} className="space-y-2">
                <label className="text-[10px] text-white/40 uppercase tracking-widest">{col.label}{col.required ? '*' : ''}</label>
                {col.type === 'currency' ? (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nexus-cyan">$</span>
                    <input
                      type="number"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-8 pr-4 outline-none focus:border-nexus-cyan/50"
                      onChange={(e) => setData({ ...data, [col.id]: e.target.value })}
                    />
                  </div>
                ) : col.type === 'progress' ? (
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="w-full accent-nexus-cyan"
                    onChange={(e) => setData({ ...data, [col.id]: e.target.value })}
                  />
                ) : (
                  <input
                    type={col.type === 'number' ? 'number' : 'text'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-nexus-cyan/50"
                    placeholder={`Enter ${col.label.toLowerCase()}...`}
                    onChange={(e) => setData({ ...data, [col.id]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </GlassCard>

          <GlassCard className={cn("space-y-4 transition-colors", isVip ? "bg-nexus-coral/10 border-nexus-coral/30" : "")}>
            <div className="flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2">
                <Diamond size={18} className={isVip ? "text-nexus-coral" : "text-white/20"} />
                Mark as VIP Priority
              </h3>
              <button 
                onClick={() => setIsVip(!isVip)}
                className={cn(
                  "w-12 h-6 rounded-full transition-all relative",
                  isVip ? "bg-nexus-coral" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  isVip ? "left-7" : "left-1"
                )} />
              </button>
            </div>
          </GlassCard>

          <Button onClick={handleSave} className="w-full" size="lg">
            <Save size={20} /> Commit to Vault
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- Dashboard Component ---
const Dashboard = ({ onSelectSection, onAddVault, onEditVault }: { onSelectSection: (id: string) => void, onAddVault?: () => void, onEditVault?: (id: number) => void }) => {
  const sections = useLiveQuery(() => db.sections.toArray()) || [];
  const entriesCount = useLiveQuery(() => db.entries.count()) || 0;
  const [insight, setInsight] = useState("Analyzing your recent activity...");

  useEffect(() => {
    // Simulate AI insight on mount
    const insights = [
      "You haven't followed up with 3 VIP customers in 7 days.",
      "Most of your new leads are tagged 'Urgent' this week.",
      "Tuesday is your most productive day for entry logging.",
      "Relationship health score for 'Ahmed Al Farsi' is dropping."
    ];
    setInsight(insights[Math.floor(Math.random() * insights.length)]);
  }, []);

  return (
    <div className="space-y-8 pb-32 pt-8 px-6 max-w-5xl mx-auto w-full">
      {/* Greeting Header */}
      <header className="flex items-center justify-between z-10">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="heading-display text-4xl flex items-center gap-3">
            <span className="text-nexus-cyan">NEXUS</span>
            <span className="h-6 w-[2px] bg-white/20"></span>
            <span className="text-xl font-light text-slate-400 uppercase tracking-[0.2em]">The Command Center</span>
          </h1>
          <p className="text-slate-500 mt-1">Greetings, User. It's {format(new Date(), 'EEEE, MMM do • hh:mm a')}</p>
        </motion.div>
        
        <div className="hidden md:flex items-center gap-6">
          <div className="text-right">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">System Health</div>
            <div className="text-nexus-cyan font-bold text-lg">94% Optimal</div>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-nexus-cyan p-1">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-nexus-cyan to-nexus-violet"></div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Pulse & AI */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Today's Pulse */}
          <GlassCard variant="cyan" className="bg-nexus-cyan/5 relative group p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-nexus-cyan/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-display text-xl flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-nexus-cyan animate-pulse"></span>
                Today's Pulse
              </h2>
              <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-400">
                AI Briefing Active
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 rounded-3xl bg-white/5 border border-white/10 hover:border-nexus-cyan/30 transition-all">
                <div className="text-3xl font-bold text-nexus-amber">04</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">VIP Tasks</div>
              </div>
              <div className="p-4 rounded-3xl bg-white/5 border border-white/10 hover:border-nexus-cyan/30 transition-all">
                <div className="text-3xl font-bold text-nexus-cyan">{entriesCount}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Total Leads</div>
              </div>
              <div className="p-4 rounded-3xl bg-nexus-coral/10 border border-nexus-coral/20">
                <div className="text-3xl font-bold text-nexus-coral">02</div>
                <div className="text-[10px] text-nexus-coral uppercase tracking-widest mt-1">Hot Alerts</div>
              </div>
            </div>

            {/* Heatmap Simulation */}
            <div className="mt-4 pt-6 border-t border-white/5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Field Activity Log</span>
                <span className="text-[10px] text-nexus-cyan font-bold tracking-widest">Streak: 14 Days</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {[...Array(40)].map((_, i) => (
                  <div key={i} className={cn(
                    "w-3 h-3 rounded-[2px]",
                    i % 7 === 0 ? "bg-slate-800" :
                    i % 5 === 0 ? "bg-nexus-cyan/60" :
                    i % 3 === 0 ? "bg-nexus-violet/40" : "bg-white/5"
                  )} />
                ))}
              </div>
            </div>
          </GlassCard>

          {/* AI Intelligence */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <GlassCard variant="violet" className="bg-nexus-violet/5 p-6 border-nexus-violet/20 flex gap-5 items-start">
              <div className="p-4 bg-nexus-violet/20 rounded-2xl border border-nexus-violet/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                <Sparkles size={24} className="text-nexus-violet" />
              </div>
              <div>
                <h4 className="heading-display text-nexus-violet mb-1 text-sm uppercase tracking-widest">Gemini Mind Insight</h4>
                <p className="text-sm italic text-slate-300 leading-relaxed font-sans">
                  "{insight}"
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Right Column: Sections Quick Access */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <h3 className="text-[10px] text-slate-500 uppercase tracking-[0.2em] px-2 font-bold">My Workspace</h3>
            <div className="grid grid-cols-2 gap-3">
              {sections.map((section, idx) => (
                <div key={section.id} className="relative group">
                  <GlassCard 
                    onClick={() => onSelectSection(section.id!.toString())}
                    className="flex flex-col items-center justify-center text-center py-6 px-4 cursor-pointer gap-2 h-full"
                    variant={idx % 2 === 0 ? 'cyan' : 'violet'}
                  >
                    <span className="text-3xl mb-1">{section.emoji}</span>
                    <div className="text-xs font-bold uppercase tracking-widest text-slate-200">{section.name}</div>
                    <div className="text-[9px] text-white/30 tracking-[0.1em]">{entriesCount} Entries</div>
                  </GlassCard>
                  
                  {onEditVault && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditVault(section.id!);
                      }}
                      className="absolute top-2 right-2 p-2 rounded-full bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
                    >
                      <Settings size={14} className="text-white/40" />
                    </button>
                  )}
                </div>
              ))}
              
              <button
                onClick={onAddVault}
                className="nexus-glass p-6 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-700 hover:border-nexus-cyan/40 hover:bg-nexus-cyan/5 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-nexus-cyan/20 flex items-center justify-center transition-colors">
                  <Plus size={20} className="text-slate-500 group-hover:text-nexus-cyan" />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 group-hover:text-nexus-cyan">New Vault</span>
              </button>
            </div>
          </div>

          <GlassCard className="flex-1 p-6 flex flex-col gap-4">
             <h3 className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">System Status</h3>
             <div className="space-y-3">
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '75%' }} className="h-full bg-nexus-cyan" />
                </div>
                <p className="text-[10px] text-slate-500">Vault Capacity: 75% Utilized</p>
             </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

// --- Entries List View ---
const EntriesView = ({ sectionId, onBack, onAddEntry, onEditVault }: { sectionId: string, onBack: () => void, onAddEntry: () => void, onEditVault: (id: number) => void }) => {
  const section = useLiveQuery(() => db.sections.get(Number(sectionId)), [sectionId]);
  const entries = useLiveQuery(() => db.entries.where({ sectionId }).toArray(), [sectionId]) || [];
  const [search, setSearch] = useState("");

  if (!section) return null;

  const handleDeleteEntry = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this entry?")) {
      await db.entries.delete(id);
    }
  };

  const filteredEntries = entries.filter(e => 
    Object.values(e.data).some(val => val?.toString().toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="pb-32 min-h-screen">
      <div className="sticky top-0 z-50 p-4 pt-8 bg-nexus-bg/80 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} size="sm" className="px-2">
              <ArrowLeft size={20} />
            </Button>
            <div>
              <h2 className="heading-display text-2xl flex items-center gap-2">
                {section.emoji} {section.name}
              </h2>
            </div>
          </div>
          <Button variant="ghost" onClick={() => onEditVault(section.id!)} size="sm" className="bg-white/5 border border-white/10">
            <Settings size={20} />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <input
            type="text"
            placeholder={`Search ${section.name}...`}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-nexus-cyan/50 transition-colors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="px-4 mt-6 space-y-4 max-w-4xl mx-auto">
        {filteredEntries.map((entry) => (
          <GlassCard key={entry.id} glowColor={section.color} className="p-5 relative group/entry">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="text-lg font-bold">
                  {entry.data[section.primaryFieldId] || "Untitled Entry"}
                </h4>
                <div className="flex gap-2 mt-1">
                  {entry.tags.map(t => (
                    <span key={t} className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-white/60">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleDeleteEntry(entry.id!)}
                  className="p-2 rounded-lg bg-white/5 opacity-0 group-hover/entry:opacity-100 hover:bg-nexus-coral/20 hover:text-nexus-coral transition-all"
                >
                  <Trash2 size={16} />
                </button>
                <div className="flex flex-col items-end gap-2 text-right">
                  {entry.highlight && (
                    <span className="p-1 px-2 rounded-lg bg-nexus-coral/20 text-nexus-coral text-[10px] font-bold border border-nexus-coral/20 flex items-center gap-1 uppercase tracking-tighter">
                      <Zap size={10} /> {entry.highlight.type}
                    </span>
                  )}
                  {entry.reminder && (
                    <Bell size={14} className="text-nexus-amber" />
                  )}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-y-2 mt-4 pt-4 border-t border-white/5">
              {section.columns.filter(c => c.showInPreview && c.id !== section.primaryFieldId).map(col => (
                <div key={col.id}>
                  <div className="text-[10px] text-white/30 uppercase tracking-widest">{col.label}</div>
                  <div className="text-sm font-medium">{entry.data[col.id]?.toString() || '-'}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        ))}

        {filteredEntries.length === 0 && (
          <div className="text-center py-20 opacity-30">
            <Layers size={48} className="mx-auto mb-4" />
            <p>No entries found in this vault.</p>
          </div>
        )}
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed right-6 bottom-24 w-16 h-16 bg-nexus-cyan rounded-2xl shadow-xl flex items-center justify-center text-nexus-bg z-50 overflow-hidden"
      >
        <Plus size={32} strokeWidth={3} />
      </motion.button>
    </div>
  );
};

// --- AI Chat Drawer ---
const NexusMind = ({ onClose }: { onClose: () => void }) => {
  const entries = useLiveQuery(() => db.entries.reverse().limit(20).toArray()) || [];
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    setIsTyping(true);
    // Pass recent entries as context to NEXUS Mind
    const response = await askNexus(userMsg, entries);
    setMessages(prev => [...prev, { role: 'bot', text: response }]);
    setIsTyping(false);
  };

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      className="fixed inset-0 z-[100] bg-nexus-bg/95 backdrop-blur-2xl flex flex-col"
    >
      <div className="p-6 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-nexus-cyan flex items-center justify-center">
            <Sparkles size={24} className="text-nexus-bg" />
          </div>
          <div>
            <h2 className="heading-display text-xl text-nexus-cyan">NEXUS MIND</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Quantum Intelligence</p>
          </div>
        </div>
        <Button variant="ghost" onClick={onClose} className="p-2"><X /></Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-8 text-white/40">
            <Sparkles size={64} className="mb-6 opacity-20" />
            <h3 className="heading-display mb-2 text-white/60">I am Nexus</h3>
            <p className="text-sm">Ask me to analyze your data, draft messages, or predict follow-ups.</p>
            <div className="mt-8 grid grid-cols-1 gap-2 w-full max-w-xs">
              <button onClick={() => setInput("Show my VIP follow-ups")} className="p-3 text-xs bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">"Show my VIP follow-ups"</button>
              <button onClick={() => setInput("Who did I visit yesterday?")} className="p-3 text-xs bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">"Who did I visit yesterday?"</button>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "p-4 rounded-2xl max-w-[85%] text-sm",
              m.role === 'bot' 
                ? "bg-white/10 text-white rounded-tl-none border border-white/5" 
                : "bg-nexus-cyan/20 text-nexus-cyan border border-nexus-cyan/30 ml-auto rounded-tr-none"
            )}
          >
            {m.text}
          </motion.div>
        ))}
        {isTyping && (
          <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none w-20 flex gap-1 items-center justify-center">
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-white rounded-full" />
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-white rounded-full" />
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-white rounded-full" />
          </div>
        )}
      </div>

      <div className="p-4 safe-bottom">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-2 flex items-center gap-2">
          <input
            autoFocus
            type="text"
            placeholder="Talk to Nexus Mind..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white p-2"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button onClick={handleSend} size="sm" className="p-3">
            <ChevronRight />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// --- Splash Screen ---
const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-nexus-bg flex flex-col items-center justify-center p-8 overflow-hidden"
    >
      <div className="relative">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            boxShadow: [
              "0 0 20px rgba(0,245,255,0.2)",
              "0 0 60px rgba(139,92,246,0.4)",
              "0 0 20px rgba(0,245,255,0.2)"
            ]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-32 h-32 bg-gradient-to-tr from-nexus-cyan to-nexus-violet rounded-[2rem] flex items-center justify-center relative z-10"
        >
          <Sparkles size={64} className="text-white" strokeWidth={1} />
        </motion.div>
        {/* Particle circles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              scale: [0, 1.5, 0],
              x: [0, (i % 2 === 0 ? 100 : -100) * Math.random(), 0],
              y: [0, (i % 3 === 0 ? 100 : -100) * Math.random(), 0],
              opacity: [0, 0.5, 0]
            }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
            className="absolute top-1/2 left-1/2 w-4 h-4 rounded-full bg-nexus-cyan/30 blur-xl"
          />
        ))}
      </div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-center"
      >
        <h1 className="heading-display text-5xl tracking-[0.2em] mb-4">NEXUS</h1>
        <div className="h-1 w-24 bg-nexus-cyan mx-auto rounded-full" />
        <p className="mt-4 text-xs text-white/40 uppercase tracking-[0.4em]">Field Intelligence established</p>
      </motion.div>
    </motion.div>
  );
};

// --- Main App Component ---
export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'sections' | 'reminders' | 'profile'>('home');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<number | undefined>();
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Initialize DB with seed data if empty
  useEffect(() => {
    const init = async () => {
      const count = await db.sections.count();
      if (count === 0) {
        await db.sections.bulkAdd(getInitialSections());
        // Add a sample entry
        const sections = await db.sections.toArray();
        await db.entries.add({
          sectionId: sections[0].id!.toString(),
          data: { name: 'Ahmed Al Farsi', phone: '050-1234567', stage: 'Prospect', value: 50000 },
          tags: ['VIP', 'New Lead'],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          highlight: { type: 'vip', note: 'Met at Dubai Mall expo' }
        });
      }
      setInitialized(true);
    };
    init();
  }, []);

  const handleEditVault = (id: number) => {
    setEditingSectionId(id);
    setShowBuilder(true);
  };

  if (!initialized) return <div className="min-h-screen bg-nexus-bg flex items-center justify-center"><Sparkles className="animate-spin text-nexus-cyan" /></div>;

  return (
    <div className="min-h-screen bg-nexus-bg text-slate-200 selection:bg-nexus-cyan/30 relative flex flex-col overflow-x-hidden">
      {/* Animated Mesh Background */}
      <div className="absolute inset-0 bg-mesh pointer-events-none z-0"></div>
      
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>
      
      {/* Dynamic Screen Content */}
      <main className="flex-1 z-10 relative overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
        {selectedSectionId ? (
          <motion.div
            key="section-detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <EntriesView 
              sectionId={selectedSectionId} 
              onBack={() => setSelectedSectionId(null)} 
              onAddEntry={() => setShowAddEntry(true)}
              onEditVault={handleEditVault}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`tab-${activeTab}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            {activeTab === 'home' && (
              <Dashboard 
                onSelectSection={setSelectedSectionId} 
                onAddVault={() => {
                  setEditingSectionId(undefined);
                  setShowBuilder(true);
                }} 
                onEditVault={handleEditVault}
              />
            )}
            {activeTab === 'sections' && (
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="heading-display text-3xl">Your Vaults</h2>
                  <Button variant="ghost" onClick={() => {
                    setEditingSectionId(undefined);
                    setShowBuilder(true);
                  }} size="sm">
                    <Plus size={18} />
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <Dashboard 
                    onSelectSection={setSelectedSectionId} 
                    onAddVault={() => {
                      setEditingSectionId(undefined);
                      setShowBuilder(true);
                    }}
                    onEditVault={handleEditVault}
                  />
                </div>
              </div>
            )}
            {activeTab === 'reminders' && (
              <div className="p-8 text-center opacity-40">
                <Bell className="mx-auto mb-4" size={48} />
                <p>Reminders Watchtower loading...</p>
              </div>
            )}
            {activeTab === 'profile' && (
              <div className="p-8 text-center opacity-40">
                <Settings className="mx-auto mb-4" size={48} />
                <p>System Control Panel loading...</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </main>

      {/* AI Assistant Toggle */}
      <AnimatePresence>
        {showAi && <NexusMind onClose={() => setShowAi(false)} />}
      </AnimatePresence>

      {/* Section Builder */}
      <AnimatePresence>
        {showBuilder && (
          <SectionBuilder 
            sectionId={editingSectionId}
            onSave={(deletedId) => {
              setShowBuilder(false);
              setEditingSectionId(undefined);
              // If the vault was deleted, clear selection if it was the current one
              if (deletedId && selectedSectionId === deletedId.toString()) {
                setSelectedSectionId(null);
              }
            }} 
            onCancel={() => {
              setShowBuilder(false);
              setEditingSectionId(undefined);
            }} 
          />
        )}
      </AnimatePresence>

      {/* Add Entry */}
      <AnimatePresence>
        {showAddEntry && selectedSectionId && (
          <AddEntryView 
            sectionId={selectedSectionId} 
            onSave={() => setShowAddEntry(false)} 
            onCancel={() => setShowAddEntry(false)} 
          />
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      {!selectedSectionId && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl z-[60]">
          <GlassCard className="p-2 py-4 rounded-[2rem] flex justify-around items-center cyan-glow shadow-2xl bg-black/60 relative">
            <div className="flex items-center justify-around w-full px-2">
              <NavIcon active={activeTab === 'home'} icon={LayoutDashboard} onClick={() => setActiveTab('home')} label="Command" />
              <NavIcon active={activeTab === 'sections'} icon={FolderKanban} onClick={() => setActiveTab('sections')} label="Vaults" />
              
              {/* Center AI FAB */}
              <motion.button
                whileHover={{ scale: 1.1, y: -5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowAi(true)}
                className="w-16 h-16 bg-nexus-cyan text-nexus-bg rounded-full shadow-[0_0_20px_rgba(0,245,255,0.6)] flex items-center justify-center -mt-16 border-4 border-nexus-bg transition-shadow relative z-[70]"
              >
                <Plus size={32} strokeWidth={3} />
              </motion.button>

              <NavIcon active={activeTab === 'reminders'} icon={Bell} onClick={() => setActiveTab('reminders')} label="Watch" />
              <NavIcon active={activeTab === 'profile'} icon={Settings} onClick={() => setActiveTab('profile')} label="Control" />
            </div>
          </GlassCard>
        </nav>
      )}
    </div>
  );
}

function NavIcon({ active, icon: Icon, onClick, label }: { active: boolean, icon: any, onClick: () => void, label: string }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5 group min-w-[60px]">
      <motion.div
        animate={{ 
          scale: active ? 1.1 : 1,
          color: active ? '#00F5FF' : '#64748b' // slate-500
        }}
        className="transition-colors"
      >
        <Icon size={22} />
      </motion.div>
      <span className={cn(
        "text-[9px] uppercase tracking-widest font-bold transition-all",
        active ? "text-nexus-cyan opacity-100" : "text-slate-500 opacity-60 group-hover:opacity-100"
      )}>
        {label}
      </span>
    </button>
  );
}

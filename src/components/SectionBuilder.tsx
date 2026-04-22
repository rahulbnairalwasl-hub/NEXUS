import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Sparkles, Save, Trash2, GripVertical } from 'lucide-react';
import { GlassCard, Button, cn } from './Shared';
import { suggestColumns } from '../lib/gemini';
import { db, type Section, type SectionColumn } from '../lib/db';

const COLUMN_TYPES = [
  { value: 'text', label: '📝 Text' },
  { value: 'number', label: '🔢 Number' },
  { value: 'email', label: '📧 Email' },
  { value: 'phone', label: '📞 Phone' },
  { value: 'currency', label: '💰 Currency' },
  { value: 'rating', label: '⭐ Rating' },
  { value: 'progress', label: '📊 Progress' },
  { value: 'date', label: '📅 Date' },
];

export const SectionBuilder = ({ onSave, onCancel, sectionId }: { onSave: (deletedId?: number) => void; onCancel: () => void; sectionId?: number }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('📁');
  const [color, setColor] = useState('#00F5FF');
  const [columns, setColumns] = useState<SectionColumn[]>([
    { id: 'name', label: 'Name', type: 'text', required: true, showInPreview: true }
  ]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  // Load existing section if sectionId is provided
  React.useEffect(() => {
    if (sectionId) {
      console.log('NEXUS Architect: Loading vault for editing, ID:', sectionId);
      db.sections.get(sectionId).then(section => {
        if (section) {
          setName(section.name);
          setDescription(section.description);
          setEmoji(section.emoji);
          setColor(section.color);
          setColumns(section.columns);
        } else {
          console.error('NEXUS Architect: Vault not found in database:', sectionId);
        }
      }).catch(err => {
        console.error('NEXUS Architect: Database error loading vault:', err);
      });
    }
  }, [sectionId]);

  const handleAddColumn = () => {
    const id = `col_${Date.now()}`;
    setColumns([...columns, { id, label: 'New Field', type: 'text', required: false, showInPreview: true }]);
  };

  const handleAiSuggest = async () => {
    if (!name) return alert('Please enter a section name first.');
    setIsSuggesting(true);
    const suggested = await suggestColumns(name, description);
    if (suggested.length > 0) {
      setColumns(suggested.map((s: any, i: number) => ({ ...s, id: `ai_${i}_${Date.now()}` })));
    }
    setIsSuggesting(false);
  };

  const handleSave = async () => {
    if (!name) return;
    const sectionData: Partial<Section> = {
      name,
      description,
      emoji,
      color,
      columns,
      primaryFieldId: columns[0]?.id || 'name',
    };

    try {
      if (sectionId) {
        console.log('NEXUS Architect: Updating vault:', sectionId);
        await db.sections.update(sectionId, { ...sectionData, updatedAt: Date.now() });
      } else {
        console.log('NEXUS Architect: Establishing new vault');
        await db.sections.add({
          ...sectionData as Section,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
      onSave();
    } catch (error) {
      console.error('NEXUS Architect: Save failed:', error);
      alert('Failed to save vault. Review system logs.');
    }
  };

  const handleDelete = async () => {
    if (!sectionId) return;
    
    setIsDeleting(true);
    console.log('NEXUS Architect: Commencing vault erasure for ID:', sectionId);
    
    try {
      // Delete entries first - ensured type match for string sectionId in entries
      const entriesDeleted = await db.entries.where({ sectionId: sectionId.toString() }).delete();
      console.log(`NEXUS Architect: Cleared ${entriesDeleted} entries from vault ${sectionId}`);
      
      // Delete section
      await db.sections.delete(sectionId);
      console.log('NEXUS Architect: Vault record permanently removed from NEXUS storage');
      
      onSave(sectionId);
    } catch (error) {
      console.error('NEXUS Architect: Erasure sequence failed:', error);
      alert('Security Protocol: Vault erasure failed. Check database health.');
      setIsDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-nexus-bg overflow-y-auto pb-20">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="heading-display text-3xl">{sectionId ? 'Re-Architect' : 'Architect'} Vault</h2>
          <Button variant="ghost" onClick={onCancel} className="p-2"><X /></Button>
        </div>

        <div className={cn("space-y-6 transition-opacity", isDeleting ? "opacity-30 pointer-events-none" : "opacity-100")}>
          <GlassCard className="space-y-4">
            <div className="flex gap-4">
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-16 h-16 text-3xl bg-white/5 border border-white/10 rounded-2xl text-center"
                placeholder="📁"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent border-b border-white/10 text-2xl font-bold focus:border-nexus-cyan outline-none pb-2"
                  placeholder="Vault Name (e.g. Sales Leads)"
                />
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-transparent border-none text-white/50 text-sm mt-2 outline-none"
                  placeholder="What is this vault for?"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['#00F5FF', '#8B5CF6', '#FF4F6B', '#FFB800', '#10B981'].map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </GlassCard>

          <div className="flex justify-between items-center px-2">
            <h3 className="heading-display text-lg">Columns (Fields)</h3>
            <Button variant="ghost" onClick={handleAiSuggest} size="sm" className="text-nexus-cyan border-nexus-cyan/20">
              <Sparkles size={16} className={isSuggesting ? 'animate-spin' : ''} />
              {isSuggesting ? 'Thinking...' : 'AI Suggest'}
            </Button>
          </div>

          <div className="space-y-3">
            {columns.map((col, idx) => (
              <GlassCard key={col.id} className="p-4 flex gap-4 items-center">
                <GripVertical className="text-white/20 cursor-move" size={20} />
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={col.label}
                    onChange={(e) => {
                      const newCols = [...columns];
                      newCols[idx].label = e.target.value;
                      setColumns(newCols);
                    }}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none"
                  />
                  <select
                    value={col.type}
                    onChange={(e) => {
                      const newCols = [...columns];
                      newCols[idx].type = e.target.value as any;
                      setColumns(newCols);
                    }}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none"
                  >
                    {COLUMN_TYPES.map(t => <option key={t.value} value={t.value} className="bg-nexus-bg">{t.label}</option>)}
                  </select>
                </div>
                <button 
                  onClick={() => setColumns(columns.filter((_, i) => i !== idx))}
                  className="text-white/20 hover:text-nexus-coral transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </GlassCard>
            ))}
            <Button variant="ghost" onClick={handleAddColumn} className="w-full border-dashed">
              <Plus size={20} /> Add Field
            </Button>
          </div>

          <div className="pt-8 space-y-4">
            <Button onClick={handleSave} className="w-full" size="lg">
              <Save size={20} /> {sectionId ? 'Update Vault Intelligence' : 'Establish Vault'}
            </Button>
            
            {sectionId && !showConfirmDelete && (
              <Button 
                onClick={() => setShowConfirmDelete(true)} 
                variant="danger" 
                className="w-full bg-transparent border border-nexus-coral/30 text-nexus-coral hover:bg-nexus-coral/10" 
                size="md"
              >
                Erase Vault from NEXUS
              </Button>
            )}

            {showConfirmDelete && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-3xl border-2 border-nexus-coral bg-nexus-coral/5 space-y-4"
              >
                <p className="text-center text-sm font-bold text-nexus-coral uppercase tracking-widest leading-relaxed">
                  Final Decision Required:<br/>
                  All entries in "{name}" will be purged.
                </p>
                <div className="flex gap-4">
                  <Button onClick={handleDelete} variant="danger" className="flex-1">
                    {isDeleting ? 'Erasing...' : 'Confirm Erase'}
                  </Button>
                  <Button onClick={() => setShowConfirmDelete(false)} variant="ghost" className="flex-1">
                    Abort
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
        
        {isDeleting && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[120] backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
              <Sparkles size={48} className="animate-spin text-nexus-cyan" />
              <p className="heading-display text-sm tracking-widest text-nexus-cyan animate-pulse">VAULT ERASURE IN PROGRESS</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

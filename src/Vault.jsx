import React, { useState, useRef, useEffect } from 'react';
import { useCollections, useReferenceItems, uploadFile } from './supabase';

// Project Type Icons
const ProjectTypeIcons = {
  brand: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" /></svg>),
  website: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" /></svg>),
  product: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>),
  decks: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" /></svg>)
};

const projectTypes = [
  { id: 'brand', name: 'Brand' },
  { id: 'website', name: 'Website' },
  { id: 'product', name: 'Product' },
  { id: 'decks', name: 'Decks' }
];

const toRoman = (num) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][num - 1] || num;

const getRelativeTime = (dateString) => {
  if (!dateString) return null;
  const diffDays = Math.floor((new Date() - new Date(dateString)) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 28) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

const getAgeColor = (dateString) => {
  if (!dateString) return { bg: '#f5f2ed', text: '#999', dot: '#ccc' };
  const diffDays = Math.floor((new Date() - new Date(dateString)) / (1000 * 60 * 60 * 24));
  if (diffDays <= 7) return { bg: '#f0fdf4', text: '#166534', dot: '#22c55e' };
  if (diffDays <= 28) return { bg: '#fffbeb', text: '#92400e', dot: '#f59e0b' };
  if (diffDays <= 90) return { bg: '#fff7ed', text: '#9a3412', dot: '#f97316' };
  return { bg: '#fef2f2', text: '#991b1b', dot: '#ef4444' };
};

const AgeIndicator = ({ dateString }) => {
  const age = getAgeColor(dateString);
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs" style={{ backgroundColor: age.bg, color: age.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: age.dot }} />
      {getRelativeTime(dateString) || 'No date'}
    </div>
  );
};

const FileTypeIcon = ({ type }) => {
  if (type === 'image') return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  if (type === 'video') return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
  if (type === 'pdf') return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
};

export default function Vault() {
  const [activeProjectType, setActiveProjectType] = useState('brand');
  const [activeCollectionId, setActiveCollectionId] = useState(null);
  const [selectedReference, setSelectedReference] = useState(null);
  const [isNewCollectionModalOpen, setIsNewCollectionModalOpen] = useState(false);
  const [newCollectionTitle, setNewCollectionTitle] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');
  const [newCollectionTags, setNewCollectionTags] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [deleteReferenceConfirm, setDeleteReferenceConfirm] = useState(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [editingTags, setEditingTags] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // SUPABASE HOOKS - This is the key change!
  const { collections, loading: collectionsLoading, createCollection, deleteCollection: deleteCollectionFromDb } = useCollections(activeProjectType);
  const { references, loading: referencesLoading, addReference, updateReference, deleteReference } = useReferenceItems(activeCollectionId);
  
  const activeCollection = collections.find(c => c.id === activeCollectionId);

  // Auto-select first collection when collections load or project type changes
  useEffect(() => {
    if (collections.length > 0 && !collections.find(c => c.id === activeCollectionId)) {
      setActiveCollectionId(collections[0].id);
    }
  }, [collections]);

  const handleProjectTypeChange = (typeId) => {
    setActiveProjectType(typeId);
    setActiveCollectionId(null);
  };

  const handleCreateCollection = async () => {
    if (!newCollectionTitle.trim()) return;
    const parsedTags = newCollectionTags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag.length > 0);
    const result = await createCollection({ title: newCollectionTitle.trim(), description: newCollectionDescription.trim(), tags: parsedTags });
    if (result) {
      setActiveCollectionId(result.id);
      setNewCollectionTitle('');
      setNewCollectionDescription('');
      setNewCollectionTags('');
      setIsNewCollectionModalOpen(false);
    }
  };

  const handleDeleteCollectionClick = (id, title) => setDeleteConfirmation({ id, title });

  const handleConfirmDelete = async () => {
    if (!deleteConfirmation) return;
    const success = await deleteCollectionFromDb(deleteConfirmation.id);
    if (success && activeCollectionId === deleteConfirmation.id) {
      const remaining = collections.filter(c => c.id !== deleteConfirmation.id);
      setActiveCollectionId(remaining[0]?.id || null);
    }
    setDeleteConfirmation(null);
  };

  const handleFileUpload = async (file) => {
    if (!activeCollectionId) return;
    setIsUploading(true);
    
    const fileType = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : file.type === 'application/pdf' ? 'pdf' : 'animation';
    const url = await uploadFile(file);
    
    if (url) {
      let aspectRatio = 1.33;
      if (fileType === 'image') {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await new Promise(resolve => { img.onload = () => { aspectRatio = img.width / img.height; resolve(); }; });
      }
      await addReference({ type: fileType, url, name: file.name.replace(/\.[^/.]+$/, ''), notes: '', aspect_ratio: aspectRatio });
    }
    setIsUploading(false);
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#fafaf8' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .masonry-grid { column-count: 4; column-gap: 20px; }
        @media (max-width: 1200px) { .masonry-grid { column-count: 3; } }
        @media (max-width: 900px) { .masonry-grid { column-count: 2; } }
        .masonry-item { break-inside: avoid; margin-bottom: 20px; }
      `}</style>

      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 flex flex-col h-screen sticky top-0" style={{ backgroundColor: '#fff', borderRight: '1px solid #e8e5e0' }}>
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#7c7259' }}>
              <span className="text-white font-medium" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem' }}>V</span>
            </div>
            <div>
              <h1 className="text-xl leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a', fontWeight: 500 }}>Vault</h1>
              <span className="text-xs tracking-widest uppercase" style={{ color: '#999' }}>by Interlude</span>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg" style={{ backgroundColor: '#f5f2ed' }}>
            {projectTypes.map((type) => (
              <button key={type.id} onClick={() => handleProjectTypeChange(type.id)} className="py-2 rounded-md transition-all flex items-center justify-center" style={{ backgroundColor: activeProjectType === type.id ? '#fff' : 'transparent', color: activeProjectType === type.id ? '#7c7259' : '#999', boxShadow: activeProjectType === type.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }} title={type.name}>
                {ProjectTypeIcons[type.id]}
              </button>
            ))}
          </div>
          <div className="text-center mt-2"><span className="text-xs" style={{ color: '#888' }}>{projectTypes.find(t => t.id === activeProjectType)?.name}</span></div>
        </div>

        <div className="flex-1 overflow-y-auto px-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider" style={{ color: '#999' }}>Collections</span>
            <button onClick={() => setIsNewCollectionModalOpen(true)} className="w-6 h-6 rounded flex items-center justify-center" style={{ color: '#7c7259' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>
          
          {collectionsLoading ? (
            <div className="text-center py-8"><div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: '#7c7259', borderTopColor: 'transparent' }} /></div>
          ) : (
            <div className="space-y-1">
              {collections.map((collection, index) => (
                <button key={collection.id} onClick={() => setActiveCollectionId(collection.id)} className="w-full text-left p-3 rounded-lg transition-all" style={{ backgroundColor: activeCollectionId === collection.id ? '#f5f2ed' : 'transparent' }}>
                  <div className="flex items-start gap-3">
                    <span className="text-xs mt-0.5" style={{ color: activeCollectionId === collection.id ? '#7c7259' : '#ccc', fontFamily: "'Cormorant Garamond', serif" }}>{toRoman(index + 1)}</span>
                    <h3 className="text-sm font-medium truncate" style={{ color: activeCollectionId === collection.id ? '#1a1a1a' : '#666' }}>{collection.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t" style={{ borderColor: '#e8e5e0' }}>
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f5f2ed', color: '#7c7259' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <div><p className="text-sm font-medium" style={{ color: '#1a1a1a' }}>Interlude Studio</p><p className="text-xs" style={{ color: '#999' }}>Internal Tools</p></div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        {activeCollection ? (
          <>
            <header className="flex-shrink-0 px-8 py-6" style={{ backgroundColor: '#fff', borderBottom: '1px solid #e8e5e0' }}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span style={{ color: '#7c7259' }}>{ProjectTypeIcons[activeProjectType]}</span>
                    <span className="text-xs uppercase tracking-widest" style={{ color: '#999' }}>{projectTypes.find(p => p.id === activeProjectType)?.name}</span>
                  </div>
                  <h2 className="text-3xl mb-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a', fontWeight: 500 }}>{activeCollection.title}</h2>
                  {activeCollection.description && <p className="text-sm max-w-2xl" style={{ color: '#666' }}>{activeCollection.description}</p>}
                  {activeCollection.tags?.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {activeCollection.tags.map(tag => <span key={tag} className="px-2 py-1 text-xs rounded" style={{ backgroundColor: '#f5f2ed', color: '#7c7259' }}>{tag}</span>)}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <span className="text-sm px-3 py-1 rounded-full" style={{ backgroundColor: '#f5f2ed', color: '#666' }}>{references.length} references</span>
                  <button onClick={() => handleDeleteCollectionClick(activeCollection.id, activeCollection.title)} className="p-2 rounded-lg" style={{ color: '#999' }} title="Delete collection">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8" style={{ backgroundColor: '#fafaf8' }}>
              {referencesLoading ? (
                <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#7c7259', borderTopColor: 'transparent' }} /></div>
              ) : references.length > 0 ? (
                <div className="masonry-grid">
                  {references.map((ref, index) => (
                    <div key={ref.id} onClick={() => setSelectedReference(ref)} className="masonry-item group relative bg-white rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-xl" style={{ animation: `fadeInUp 0.3s ease ${index * 30}ms forwards`, opacity: 0, border: '1px solid #e8e5e0' }}>
                      <div className="overflow-hidden" style={{ backgroundColor: '#f5f2ed', aspectRatio: ref.aspect_ratio || 1.33 }}>
                        {ref.type === 'image' && <img src={ref.url} alt={ref.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                        {ref.type === 'video' && <div className="w-full h-full flex items-center justify-center relative"><video src={ref.url} className="w-full h-full object-cover" muted /><div className="absolute inset-0 flex items-center justify-center bg-black/20"><div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center"><svg className="w-5 h-5 ml-1" style={{ color: '#7c7259' }} fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div></div></div>}
                        {ref.type === 'pdf' && <div className="w-full h-full flex items-center justify-center"><svg className="w-12 h-12" style={{ color: '#dc2626' }} fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z" /></svg></div>}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start gap-2 mb-2"><span style={{ color: '#999' }}><FileTypeIcon type={ref.type} /></span><h4 className="text-sm font-medium flex-1 line-clamp-1" style={{ color: '#1a1a1a' }}>{ref.name}</h4></div>
                        {ref.notes && <p className="text-xs line-clamp-2 mb-2" style={{ color: '#888' }}>{ref.notes}</p>}
                        <AgeIndicator dateString={ref.uploaded_at} />
                      </div>
                    </div>
                  ))}
                  <div onClick={() => !isUploading && fileInputRef.current?.click()} className="masonry-item rounded-xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-3 py-12" style={{ borderColor: '#e0dcd4', backgroundColor: '#fafaf8' }}>
                    {isUploading ? <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#7c7259', borderTopColor: 'transparent' }} /> : (
                      <>
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f5f2ed' }}><svg className="w-6 h-6" style={{ color: '#7c7259' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg></div>
                        <div className="text-center"><span className="text-sm block" style={{ color: '#666' }}>Add reference</span><span className="text-xs" style={{ color: '#bbb' }}>Image, PDF, Video</span></div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center max-w-md">
                    <div className="w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: '#f5f2ed' }}><svg className="w-10 h-10" style={{ color: '#ccc' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
                    <h3 className="text-2xl mb-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>No references yet</h3>
                    <p className="text-sm mb-6" style={{ color: '#888' }}>Add images, PDFs, or videos to this collection.</p>
                    <button onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#7c7259', color: '#fff' }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
                      Add First Reference
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: '#fafaf8' }}>
            <div className="text-center max-w-md">
              <div className="w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: '#f5f2ed' }}><svg className="w-10 h-10" style={{ color: '#ccc' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg></div>
              <h3 className="text-2xl mb-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>{collectionsLoading ? 'Loading...' : 'No collections yet'}</h3>
              <p className="text-sm mb-6" style={{ color: '#888' }}>Create a collection to start organizing your references.</p>
              <button onClick={() => setIsNewCollectionModalOpen(true)} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#7c7259', color: '#fff' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
                Create First Collection
              </button>
            </div>
          </div>
        )}
        <input ref={fileInputRef} type="file" accept="image/*,video/*,.pdf" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])} />
      </main>

      {/* Reference Detail Modal */}
      {selectedReference && (
        <div className="fixed inset-0 z-50 flex" style={{ backgroundColor: 'rgba(0,0,0,0.9)' }} onClick={() => setSelectedReference(null)}>
          <div className="flex-1 flex items-center justify-center p-8" onClick={e => e.stopPropagation()}>
            {selectedReference.type === 'image' && <img src={selectedReference.url} alt={selectedReference.name} className="max-w-full max-h-full object-contain rounded-lg" />}
            {selectedReference.type === 'video' && <video src={selectedReference.url} controls autoPlay className="max-w-full max-h-full rounded-lg" />}
            {selectedReference.type === 'pdf' && <iframe src={selectedReference.url} className="w-full h-full rounded-lg bg-white" title={selectedReference.name} />}
          </div>
          <div className="w-96 flex-shrink-0 flex flex-col" style={{ backgroundColor: '#fff' }} onClick={e => e.stopPropagation()}>
            <div className="h-2" style={{ backgroundColor: '#7c7259' }} />
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span style={{ color: '#7c7259' }}><FileTypeIcon type={selectedReference.type} /></span>
                  <span className="text-xs uppercase tracking-wider" style={{ color: '#999' }}>{selectedReference.type}</span>
                </div>
                <button 
                  onClick={() => setDeleteReferenceConfirm(selectedReference)}
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: '#999' }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#999'; }}
                  title="Delete reference"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <h3 className="text-2xl mb-4" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>{selectedReference.name}</h3>
              <div className="mb-4">
                <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Added</label>
                <AgeIndicator dateString={selectedReference.uploaded_at} />
              </div>
              <div className="mb-4">
                <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Notes / Description</label>
                <textarea
                  defaultValue={selectedReference.notes || ''}
                  onChange={e => setEditingNotes(e.target.value)}
                  placeholder="Add notes about this reference..."
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
                  style={{ backgroundColor: '#f5f2ed', border: '1px solid #e8e5e0', color: '#1a1a1a' }}
                  onFocus={e => { if (!editingNotes) setEditingNotes(selectedReference.notes || ''); }}
                />
              </div>
              <div className="mb-6">
                <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Tags</label>
                <input
                  type="text"
                  defaultValue={(selectedReference.tags || []).join(', ')}
                  onChange={e => setEditingTags(e.target.value)}
                  placeholder="e.g., hero, minimal, dark (comma separated)"
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ backgroundColor: '#f5f2ed', border: '1px solid #e8e5e0', color: '#1a1a1a' }}
                  onFocus={e => { if (!editingTags) setEditingTags((selectedReference.tags || []).join(', ')); }}
                />
                <p className="text-xs mt-1" style={{ color: '#bbb' }}>Separate with commas</p>
              </div>
              {selectedReference.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedReference.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 text-xs rounded" style={{ backgroundColor: '#f5f2ed', color: '#7c7259' }}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 border-t flex gap-2" style={{ borderColor: '#e8e5e0' }}>
              <button onClick={() => { setSelectedReference(null); setEditingNotes(''); setEditingTags(''); }} className="flex-1 py-2 rounded-lg text-sm font-medium" style={{ backgroundColor: '#f5f2ed', color: '#666' }}>Cancel</button>
              <button 
                onClick={async () => {
                  setIsSaving(true);
                  const parsedTags = editingTags ? editingTags.split(',').map(t => t.trim().toLowerCase()).filter(t => t) : selectedReference.tags;
                  await updateReference(selectedReference.id, { 
                    notes: editingNotes || selectedReference.notes, 
                    tags: parsedTags 
                  });
                  setIsSaving(false);
                  setEditingNotes('');
                  setEditingTags('');
                  setSelectedReference(null);
                }} 
                disabled={isSaving}
                className="flex-1 py-2 rounded-lg text-sm font-medium" 
                style={{ backgroundColor: '#7c7259', color: '#fff' }}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Collection Modal */}
      {isNewCollectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setIsNewCollectionModalOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl p-6" style={{ backgroundColor: '#fff' }} onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>New Collection</h3>
            <div className="mb-4">
              <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Title <span style={{ color: '#ef4444' }}>*</span></label>
              <input type="text" value={newCollectionTitle} onChange={e => setNewCollectionTitle(e.target.value)} placeholder="e.g., Summer Campaign 2025" className="w-full px-4 py-3 rounded-lg text-sm outline-none" style={{ backgroundColor: '#f5f2ed', border: '1px solid #e8e5e0', color: '#1a1a1a' }} autoFocus />
            </div>
            <div className="mb-4">
              <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Description</label>
              <textarea value={newCollectionDescription} onChange={e => setNewCollectionDescription(e.target.value)} placeholder="Brief description..." rows={3} className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none" style={{ backgroundColor: '#f5f2ed', border: '1px solid #e8e5e0', color: '#1a1a1a' }} />
            </div>
            <div className="mb-6">
              <label className="text-xs uppercase tracking-wider block mb-2" style={{ color: '#999' }}>Tags</label>
              <input type="text" value={newCollectionTags} onChange={e => setNewCollectionTags(e.target.value)} placeholder="minimal, photography (comma separated)" className="w-full px-4 py-3 rounded-lg text-sm outline-none" style={{ backgroundColor: '#f5f2ed', border: '1px solid #e8e5e0', color: '#1a1a1a' }} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setIsNewCollectionModalOpen(false)} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#f5f2ed', color: '#666' }}>Cancel</button>
              <button onClick={handleCreateCollection} disabled={!newCollectionTitle.trim()} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: newCollectionTitle.trim() ? '#7c7259' : '#ccc', color: '#fff' }}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setDeleteConfirmation(null)}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: '#fff' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#fef2f2' }}><svg className="w-6 h-6" style={{ color: '#ef4444' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
              <div><h3 className="text-xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>Delete Collection</h3><p className="text-sm" style={{ color: '#888' }}>This cannot be undone</p></div>
            </div>
            <p className="text-sm mb-6" style={{ color: '#666' }}>Delete <strong>"{deleteConfirmation.title}"</strong> and all its references?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmation(null)} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#f5f2ed', color: '#666' }}>Cancel</button>
              <button onClick={handleConfirmDelete} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#ef4444', color: '#fff' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Reference Confirmation Modal */}
      {deleteReferenceConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setDeleteReferenceConfirm(null)}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: '#fff' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#fef2f2' }}><svg className="w-6 h-6" style={{ color: '#ef4444' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
              <div><h3 className="text-xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a1a1a' }}>Delete Reference</h3><p className="text-sm" style={{ color: '#888' }}>This cannot be undone</p></div>
            </div>
            <p className="text-sm mb-6" style={{ color: '#666' }}>Delete <strong>"{deleteReferenceConfirm.name}"</strong>? The file will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteReferenceConfirm(null)} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#f5f2ed', color: '#666' }}>Cancel</button>
              <button onClick={async () => {
                await deleteReference(deleteReferenceConfirm.id);
                setDeleteReferenceConfirm(null);
                setSelectedReference(null);
              }} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ backgroundColor: '#ef4444', color: '#fff' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

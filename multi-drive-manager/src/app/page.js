'use client';
import { useState, useEffect } from 'react';
import { 
  Folder, FileText, Image as ImageIcon, Plus, 
  LayoutGrid, List as ListIcon, HardDrive, 
  Trash2, Download, Search, Film, Music, File, X
} from 'lucide-react';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [selectedAccount, setSelectedAccount] = useState('all'); 
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  // --- FILTERING LOGIC (Account + Search) ---
  useEffect(() => {
    let result = files;

    // 1. Account Filter
    if (selectedAccount !== 'all') {
      result = result.filter(f => f.ownerEmail === selectedAccount);
    }

    // 2. Search Filter
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(f => f.name.toLowerCase().includes(lowerTerm));
    }

    setFilteredFiles(result);
  }, [selectedAccount, searchTerm, files]);

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/drive/files');
      const data = await res.json();
      if (data.files) {
        setFiles(data.files);
        setAccounts(data.accounts || []);
      }
    } catch (error) {
      console.error("Error loading files:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS ---

  const handleAddAccount = async () => {
    const res = await fetch('/api/auth/login');
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  const handleDownload = (link) => {
    if (!link) return alert("Download unavailable for this file type.");
    window.open(link, '_blank');
  };

  const handleDelete = async (fileId, email) => {
    if (!confirm("Are you sure you want to move this file to Trash?")) return;
    
    setDeletingId(fileId);
    try {
      const res = await fetch('/api/drive/trash', {
        method: 'POST',
        body: JSON.stringify({ fileId, email }),
      });
      
      if (res.ok) {
        // UI se remove kar do bina reload kiye
        setFiles(prev => prev.filter(f => f.id !== fileId));
      } else {
        const errData = await res.json();
        alert(`Failed: ${errData.error || "Check permissions (Re-login)"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Network Error");
    } finally {
      setDeletingId(null);
    }
  };

  // --- HELPERS ---

  const formatSize = (bytes) => {
    if (!bytes) return '-';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getExtension = (name, mimeType) => {
    if (mimeType.includes('folder')) return 'FOLDER';
    if (mimeType.includes('google-apps')) return 'DOC';
    const ext = name.split('.').pop();
    if (ext && ext.length < 5 && ext !== name) return ext.toUpperCase();
    return 'FILE';
  };

  const getIcon = (mime) => {
    if (mime.includes('folder')) return <Folder className="text-yellow-500" size={20} />;
    if (mime.includes('image')) return <ImageIcon className="text-purple-400" size={20} />;
    if (mime.includes('video')) return <Film className="text-red-400" size={20} />;
    if (mime.includes('audio')) return <Music className="text-pink-400" size={20} />;
    if (mime.includes('pdf')) return <FileText className="text-orange-400" size={20} />;
    if (mime.includes('zip') || mime.includes('rar')) return <File className="text-green-400" size={20} />;
    return <FileText className="text-blue-400" size={20} />;
  };

  // Custom Avatar Component (Initials)
  const AccountAvatar = ({ email }) => {
    const letter = email ? email.charAt(0).toUpperCase() : '?';
    const colors = ['bg-blue-600', 'bg-violet-600', 'bg-emerald-600', 'bg-rose-600', 'bg-amber-600'];
    const colorIndex = email.length % colors.length;
    
    return (
      <div className={`w-7 h-7 rounded-full ${colors[colorIndex]} flex items-center justify-center text-[10px] font-bold text-white shadow ring-2 ring-[#0B0F19]`} title={email}>
        {letter}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-200 font-sans selection:bg-none">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-50 bg-[#0B0F19]/90 backdrop-blur-md border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
              <HardDrive size={22} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight hidden sm:block">Unified Drive</h1>
          </div>

          {/* Search & Actions */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            
            {/* Search Bar */}
            <div className="relative group flex-1 md:w-64">
              <div className="absolute left-3 top-2.5 text-gray-500 group-focus-within:text-blue-400 transition-colors">
                <Search size={16} />
              </div>
              <input 
                type="text" 
                placeholder="Search files..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800/50 text-sm text-white border border-slate-700/50 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-blue-500/50 focus:bg-slate-800 transition-all placeholder-gray-500"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-2.5 text-gray-500 hover:text-white">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* View Toggle */}
            <div className="flex bg-slate-800/50 rounded-lg p-1 border border-slate-700/50">
              <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-slate-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><LayoutGrid size={18}/></button>
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-slate-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><ListIcon size={18}/></button>
            </div>

            {/* Add Button */}
            <button onClick={handleAddAccount} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/20 active:scale-95 whitespace-nowrap">
              <Plus size={16} /> <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* FILTER TABS */}
      <div className="max-w-7xl mx-auto px-6 pt-6 pb-2">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setSelectedAccount('all')} 
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${selectedAccount === 'all' ? 'bg-white text-black border-white' : 'bg-slate-800/50 text-gray-400 border-slate-700/50 hover:bg-slate-800'}`}
          >
            All Files
          </button>
          {accounts.map((acc, i) => (
            <button 
              key={i} 
              onClick={() => setSelectedAccount(acc.email)} 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${selectedAccount === acc.email ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-slate-800/50 border-slate-700/50 text-gray-400 hover:bg-slate-800'}`}
            >
              <AccountAvatar email={acc.email} />
              {acc.email.split('@')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto p-6">
        {loading ? (
           <div className="flex flex-col items-center justify-center mt-20 gap-3 text-gray-500">
             <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
             <p className="text-sm font-medium">Scanning drives...</p>
           </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800/50 mx-auto max-w-lg">
            <div className="mx-auto w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Search className="text-gray-500" size={20} />
            </div>
            <p className="text-gray-400 font-medium">No files found</p>
            <p className="text-gray-600 text-sm mt-1">Try changing search terms or add an account</p>
          </div>
        ) : (
          <>
            {/* LIST VIEW */}
            {viewMode === 'list' && (
              <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden backdrop-blur-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/50 text-gray-500 text-[10px] uppercase tracking-wider border-b border-slate-800 font-medium">
                      <th className="p-4 w-12 text-center">#</th>
                      <th className="p-4">Name</th>
                      <th className="p-4 w-20">Ext</th>
                      <th className="p-4 w-24">Size</th>
                      <th className="p-4 w-16 text-center">Acc</th>
                      <th className="p-4 w-24 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {filteredFiles.map((file, index) => (
                      <tr key={file.id} className="hover:bg-slate-800/60 transition-colors group">
                        <td className="p-4 text-gray-600 text-center text-xs">{index + 1}</td>
                        <td className="p-4">
                          <a href={file.webViewLink} target="_blank" className="flex items-center gap-3 hover:text-blue-400 transition-colors cursor-pointer">
                            {getIcon(file.mimeType)}
                            <span className="truncate max-w-[150px] sm:max-w-xs md:max-w-md font-medium text-gray-300 group-hover:text-white">{file.name}</span>
                          </a>
                        </td>
                        <td className="p-4"><span className="px-2 py-0.5 bg-slate-800 rounded text-[10px] text-gray-400 font-mono border border-slate-700">{getExtension(file.name, file.mimeType)}</span></td>
                        <td className="p-4 text-gray-500 font-mono text-xs">{formatSize(file.size)}</td>
                        <td className="p-4 text-center"><div className="flex justify-center"><AccountAvatar email={file.ownerEmail} /></div></td>
                        <td className="p-4">
                          <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {file.webContentLink && (
                              <button onClick={() => handleDownload(file.webContentLink)} className="p-2 hover:bg-slate-700 text-gray-400 hover:text-white rounded-lg transition-all" title="Download"><Download size={15} /></button>
                            )}
                            <button onClick={() => handleDelete(file.id, file.ownerEmail)} disabled={deletingId === file.id} className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-all" title="Delete">
                              {deletingId === file.id ? <div className="w-3 h-3 border-2 border-red-500 rounded-full animate-spin border-t-transparent"></div> : <Trash2 size={15} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* GRID VIEW */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredFiles.map((file) => (
                  <div key={file.id} className="group bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 hover:border-blue-500/30 hover:bg-slate-800 transition-all flex flex-col justify-between h-44 relative overflow-hidden shadow-sm hover:shadow-lg hover:shadow-blue-900/10">
                    <div className="absolute top-3 right-3 z-10"><AccountAvatar email={file.ownerEmail} /></div>
                    <div className="flex-1 flex flex-col items-center justify-center cursor-pointer" onClick={() => window.open(file.webViewLink, '_blank')}>
                      <div className="mb-3 transform group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">{getIcon(file.mimeType)}</div>
                      <p className="text-xs text-center text-gray-300 line-clamp-2 px-1 leading-relaxed group-hover:text-blue-300 font-medium">{file.name}</p>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-800/50 pt-3 mt-1">
                      <span className="text-[10px] text-gray-500 font-mono">{formatSize(file.size)}</span>
                      <div className="flex gap-1">
                         {file.webContentLink && <button onClick={(e) => {e.stopPropagation(); handleDownload(file.webContentLink)}} className="text-gray-500 hover:text-white p-1 hover:bg-slate-700 rounded"><Download size={13}/></button>}
                         <button onClick={(e) => {e.stopPropagation(); handleDelete(file.id, file.ownerEmail)}} className="text-gray-500 hover:text-red-400 p-1 hover:bg-red-500/10 rounded"><Trash2 size={13}/></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
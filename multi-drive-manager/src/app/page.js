'use client';
import { useState, useEffect } from 'react';
import { 
  Folder, FileText, Image as ImageIcon, Plus, 
  LayoutGrid, List as ListIcon, HardDrive, 
  Trash2, Download, Filter, Film, Music, File
} from 'lucide-react';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [selectedAccount, setSelectedAccount] = useState('all'); 
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    if (selectedAccount === 'all') {
      setFilteredFiles(files);
    } else {
      setFilteredFiles(files.filter(f => f.ownerEmail === selectedAccount));
    }
  }, [selectedAccount, files]);

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/drive/files');
      const data = await res.json();
      if (data.files) {
        setFiles(data.files);
        setAccounts(data.accounts || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async () => {
    const res = await fetch('/api/auth/login');
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  const handleDownload = (link) => {
    if (!link) return alert("Download not available directly.");
    window.open(link, '_blank');
  };

  const handleDelete = async (fileId, email) => {
    if (!confirm("Move to Trash?")) return;
    setDeletingId(fileId);
    try {
      const res = await fetch('/api/drive/trash', {
        method: 'POST',
        body: JSON.stringify({ fileId, email }),
      });
      if (res.ok) {
        setFiles(prev => prev.filter(f => f.id !== fileId));
      } else {
        const err = await res.json();
        alert("Delete Failed: " + (err.error || "Unknown error"));
      }
    } catch (error) {
      console.error(error);
      alert("Delete Failed: Network Error");
    } finally {
      setDeletingId(null);
    }
  };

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
    if (mime.includes('pdf')) return <FileText className="text-orange-400" size={20} />;
    if (mime.includes('zip') || mime.includes('rar')) return <File className="text-green-400" size={20} />;
    return <FileText className="text-blue-400" size={20} />;
  };

  // Avatar Helper: Generates colored circle with initial
  const AccountAvatar = ({ email }) => {
    const letter = email ? email.charAt(0).toUpperCase() : '?';
    // Simple logic to pick color based on email length
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-red-500', 'bg-indigo-500'];
    const colorIndex = email.length % colors.length;
    
    return (
      <div className={`w-8 h-8 rounded-full ${colors[colorIndex]} flex items-center justify-center text-xs font-bold text-white shadow-md border border-white/10`} title={email}>
        {letter}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-200 p-6 font-sans">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-900/20">
            <HardDrive size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Unified Drive</h1>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="flex bg-slate-800/50 rounded-lg p-1 border border-slate-700/50">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded ${viewMode === 'grid' ? 'bg-slate-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><LayoutGrid size={18}/></button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded ${viewMode === 'list' ? 'bg-slate-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><ListIcon size={18}/></button>
          </div>
          <button onClick={handleAddAccount} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/30 active:scale-95">
            <Plus size={16} /> <span className="hidden sm:inline">Add Account</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button onClick={() => setSelectedAccount('all')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selectedAccount === 'all' ? 'bg-white text-black' : 'bg-slate-800/50 text-gray-400 border border-slate-700/50 hover:bg-slate-800'}`}>All Files</button>
        {accounts.map((acc, i) => (
          <button key={i} onClick={() => setSelectedAccount(acc.email)} className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${selectedAccount === acc.email ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-slate-800/50 border-slate-700/50 text-gray-400 hover:bg-slate-800'}`}>
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            {acc.email.split('@')[0]}
          </button>
        ))}
      </div>

      {/* Content */}
      <main>
        {loading ? (
           <div className="flex flex-col items-center justify-center mt-20 gap-3 text-gray-500">
             <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
             <p className="text-sm">Syncing drives...</p>
           </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
            <p className="text-gray-500">Folder is empty</p>
          </div>
        ) : (
          <>
            {/* List View */}
            {viewMode === 'list' && (
              <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden backdrop-blur-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/50 text-gray-500 text-[11px] uppercase tracking-wider border-b border-slate-800">
                      <th className="p-4 font-semibold w-12 text-center">#</th>
                      <th className="p-4 font-semibold">Name</th>
                      <th className="p-4 font-semibold w-24">Type</th>
                      <th className="p-4 font-semibold w-28">Size</th>
                      <th className="p-4 font-semibold w-20 text-center">Owner</th>
                      <th className="p-4 font-semibold w-24 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {filteredFiles.map((file, index) => (
                      <tr key={file.id} className="hover:bg-slate-800/40 transition-colors group">
                        <td className="p-4 text-gray-600 text-center text-xs">{index + 1}</td>
                        <td className="p-4">
                          <a href={file.webViewLink} target="_blank" className="flex items-center gap-3 hover:text-blue-400 transition-colors">
                            {getIcon(file.mimeType)}
                            <span className="truncate max-w-[180px] sm:max-w-xs md:max-w-md font-medium text-gray-300 group-hover:text-white">{file.name}</span>
                          </a>
                        </td>
                        <td className="p-4"><span className="px-2 py-1 bg-slate-800 rounded text-[10px] text-gray-400 font-mono tracking-wide">{getExtension(file.name, file.mimeType)}</span></td>
                        <td className="p-4 text-gray-500 font-mono text-xs">{formatSize(file.size)}</td>
                        <td className="p-4 text-center"><div className="flex justify-center"><AccountAvatar email={file.ownerEmail} /></div></td>
                        <td className="p-4">
                          <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {file.webContentLink && (
                              <button onClick={() => handleDownload(file.webContentLink)} className="p-2 hover:bg-slate-700 text-gray-400 hover:text-white rounded-lg transition-all" title="Download"><Download size={16} /></button>
                            )}
                            <button onClick={() => handleDelete(file.id, file.ownerEmail)} disabled={deletingId === file.id} className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-all" title="Delete">
                              {deletingId === file.id ? <div className="w-4 h-4 border-2 border-red-500 rounded-full animate-spin border-t-transparent"></div> : <Trash2 size={16} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredFiles.map((file) => (
                  <div key={file.id} className="group bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 hover:border-blue-500/30 hover:bg-slate-800 transition-all flex flex-col justify-between h-44 relative overflow-hidden">
                    <div className="absolute top-3 right-3 z-10"><AccountAvatar email={file.ownerEmail} /></div>
                    <div className="flex-1 flex flex-col items-center justify-center cursor-pointer" onClick={() => window.open(file.webViewLink, '_blank')}>
                      <div className="mb-3 transform group-hover:scale-110 transition-transform duration-300">{getIcon(file.mimeType)}</div>
                      <p className="text-xs text-center text-gray-300 line-clamp-2 px-1 leading-relaxed group-hover:text-blue-300">{file.name}</p>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-800/50 pt-3 mt-1">
                      <span className="text-[10px] text-gray-500 font-mono">{formatSize(file.size)}</span>
                      <div className="flex gap-1">
                         {file.webContentLink && <button onClick={(e) => {e.stopPropagation(); handleDownload(file.webContentLink)}} className="text-gray-500 hover:text-white p-1"><Download size={14}/></button>}
                         <button onClick={(e) => {e.stopPropagation(); handleDelete(file.id, file.ownerEmail)}} className="text-gray-500 hover:text-red-400 p-1"><Trash2 size={14}/></button>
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
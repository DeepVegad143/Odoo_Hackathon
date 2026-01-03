
import React from 'react';
// Added ChevronRight to imports to fix the error on line 101
import { FileText, Download, Eye, Plus, Search, Filter, MoreHorizontal, FileImage, FileCode, ChevronRight } from 'lucide-react';

interface DocsProps {
  onAction: (msg: string) => void;
}

export const Documents: React.FC<DocsProps> = ({ onAction }) => {
  const documents = [
    { name: 'Employment_Contract_2024.pdf', type: 'PDF', size: '1.2 MB', date: 'Jan 15, 2024', category: 'HR' },
    { name: 'Company_Policy_Manual_v2.pdf', type: 'PDF', size: '4.5 MB', date: 'Jan 15, 2024', category: 'Policy' },
    { name: 'Health_Insurance_Card.png', type: 'Image', size: '0.8 MB', date: 'Jan 20, 2024', category: 'Medical' },
    { name: 'Quarterly_Review_Q1.pdf', type: 'PDF', size: '0.5 MB', date: 'Apr 02, 2024', category: 'Review' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#2E2E2E]">HR & Shared Documents</h2>
        <button 
          onClick={() => onAction('Upload feature coming soon')}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#FF7A00] text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 hover:bg-[#FF8A10] transition-all active:scale-95"
        >
          <Plus size={20} /> Upload New
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            placeholder="Search by filename..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-gray-50 text-gray-500 font-bold text-sm rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors flex items-center gap-2">
            <Filter size={16} /> All Categories
          </button>
          <button className="px-4 py-2 bg-gray-50 text-gray-500 font-bold text-sm rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors">
            Recently Added
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {documents.map((doc, i) => (
          <div key={i} className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
            <div className="p-8 bg-gray-50 flex items-center justify-center relative">
              <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-300">
                {doc.type === 'PDF' ? <FileText size={48} className="text-red-500" /> : <FileImage size={48} className="text-blue-500" />}
              </div>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 bg-white shadow-sm rounded-lg hover:text-orange-500 transition-colors">
                  <MoreHorizontal size={18} />
                </button>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex-1 mb-4">
                <h5 className="font-bold text-gray-800 text-sm line-clamp-1 mb-1" title={doc.name}>{doc.name}</h5>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{doc.category}</span>
                  <span className="text-[10px] text-gray-300">•</span>
                  <span className="text-[10px] font-medium text-gray-400">{doc.size}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 py-2 flex items-center justify-center gap-2 bg-[#F5F6F8] text-[#2E2E2E] font-bold text-xs rounded-lg hover:bg-orange-500 hover:text-white transition-all">
                  <Eye size={14} /> View
                </button>
                <button className="flex-1 py-2 flex items-center justify-center gap-2 bg-[#F5F6F8] text-[#2E2E2E] font-bold text-xs rounded-lg hover:bg-orange-500 hover:text-white transition-all">
                  <Download size={14} /> Get
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Shared Folders Section */}
      <div className="mt-12 space-y-4">
        <h3 className="font-bold text-[#2E2E2E] text-lg">Shared Folders</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Company Policies', items: 12, color: 'bg-orange-100 text-orange-600' },
            { name: 'Product Assets', items: 45, color: 'bg-blue-100 text-blue-600' },
            { name: 'Benefit Forms', items: 8, color: 'bg-green-100 text-green-600' }
          ].map((folder, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-orange-200 hover:bg-orange-50/10 transition-all">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${folder.color}`}>
                  <FileCode size={24} />
                </div>
                <div>
                  <h6 className="font-bold text-gray-800">{folder.name}</h6>
                  <p className="text-xs text-gray-400">{folder.items} documents</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

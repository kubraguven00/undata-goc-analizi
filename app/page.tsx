"use client";
import React, { useState, useEffect } from 'react';

// TYPESCRIPT İÇİN VERİ ŞABLONU (Hataları çözen kısım)
interface MigrationItem {
  id: string;
  country: string;
  refugees: number;
  year: string;
  note: string;
  isApi: boolean;
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingItem, setEditingItem] = useState<MigrationItem | null>(null);

  // Başlangıç verilerine tipi tanımladık (never hatasını çözer)
  const [migrationData, setMigrationData] = useState<MigrationItem[]>([
    { id: 'TUR', country: 'Türkiye', refugees: 3600000, year: '2024', note: 'Bölgesel Yönetim Kaydı ve Geçici Koruma Statüsü analizi.', isApi: true },
    { id: 'DEU', country: 'Almanya', refugees: 2100000, year: '2024', note: 'AB Göç Paktı çerçevesinde incelenen veriler.', isApi: true },
    { id: 'JOR', country: 'Ürdün', refugees: 3000000, year: '2024', note: 'UNHCR kayıtlarına dayalı saha gözlemi.', isApi: true }
  ]);

  const [newCountry, setNewCountry] = useState("");
  const [newPopulation, setNewPopulation] = useState("");
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    document.title = "UNData PRO | Küresel Göç Analiz Paneli";
    const fetchData = async () => {
      try {
        const response = await fetch('https://api.worldbank.org/v2/country/all/indicator/SM.POP.REFG?format=json&per_page=100&mrv=1');
        const result = await response.json();
        if (result && result[1]) {
          const apiData = result[1]
            .filter((item: any) => item.value !== null)
            .slice(0, 15)
            .map((item: any) => ({
              id: item.countryiso3code || Math.random().toString(),
              country: item.country.value,
              refugees: item.value || 0,
              year: item.date,
              note: "Dünya Bankası resmi verisidir.",
              isApi: true
            }));
          setMigrationData((prev) => {
            const manuals = prev.filter(i => !i.isApi);
            return [...manuals, ...apiData];
          });
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const maxRefugees = Math.max(...migrationData.map(o => o.refugees || 0), 1);

  // handleSave fonksiyonuna FormEvent tipi ekledik
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      const updatedData = migrationData.map(item => 
        item.id === editingItem.id 
          ? { ...item, country: newCountry, refugees: parseInt(newPopulation) || 0, note: newNote }
          : item
      );
      setMigrationData(updatedData);
    } else {
      const newItem: MigrationItem = {
        id: Math.random().toString(36).substr(2, 9),
        country: newCountry, refugees: parseInt(newPopulation) || 0,
        year: "2024", note: newNote, isApi: false
      };
      setMigrationData([newItem, ...migrationData]);
    }
    closeModal();
  };

  const openEditModal = (item: MigrationItem) => {
    setEditingItem(item);
    setNewCountry(item.country);
    setNewPopulation(item.refugees.toString());
    setNewNote(item.note);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setNewCountry(""); setNewPopulation(""); setNewNote("");
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Bu veriyi silmek istediğinize emin misiniz?")) {
      setMigrationData(migrationData.filter(item => item.id !== id));
    }
  };

  const filteredData = migrationData.filter(item =>
    (item.country || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-[#F1F5F9] font-sans">
      <aside className="w-72 bg-[#1E293B] text-white p-8 flex flex-col shadow-2xl">
        <div className="mb-10 pb-6 border-b border-slate-700 text-center">
          <h1 className="text-2xl font-black text-blue-400 italic tracking-tighter">UNData <span className="text-white">PRO</span></h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">YBS Karar Destek</p>
        </div>
        <nav className="space-y-2 flex-1 text-sm">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full text-left p-4 rounded-2xl font-bold transition-all flex items-center gap-3 ${activeTab === 'dashboard' ? 'bg-blue-600 shadow-lg scale-105' : 'hover:bg-slate-800 text-slate-400'}`}>📊 Dashboard</button>
          <button onClick={() => setActiveTab('notes')} className={`w-full text-left p-4 rounded-2xl font-bold transition-all flex items-center gap-3 ${activeTab === 'notes' ? 'bg-blue-600 shadow-lg scale-105' : 'hover:bg-slate-800 text-slate-400'}`}>📝 Analiz Raporu</button>
        </nav>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-start mb-10">
          <div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tight">Küresel Göç Analizi</h2>
            <div className="h-1.5 w-20 bg-blue-500 rounded-full mt-2"></div>
          </div>
          <div className="bg-white px-8 py-4 rounded-3xl shadow-sm border border-slate-200 text-right">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sistem Yöneticisi</p>
             <p className="font-bold text-slate-800">Kübra Güven</p>
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-200">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Toplam Kayıt</p>
                <p className="text-3xl font-black text-slate-800">{migrationData.length}</p>
              </div>
              <div className="bg-white p-8 rounded-[32px] shadow-sm border-2 border-red-100 border-l-8 border-l-red-500">
                <p className="text-xs font-black text-red-500 uppercase tracking-widest mb-2">Kritik Bölge</p>
                <p className="text-3xl font-black text-red-600">{migrationData.filter(i => i.refugees > 1000000).length}</p>
              </div>
              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-200 text-blue-500 text-sm font-bold">Veri Kaynağı: World Bank</div>
              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-200 text-emerald-500 font-black text-[10px] uppercase">YBS Durum: Aktif</div>
            </div>

            <div className="bg-white rounded-[40px] shadow-xl border border-slate-200 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xl font-black text-slate-800">Ülke Bazlı Hareketlilik Listesi</h3>
                <div className="flex gap-4">
                  <input onChange={(e) => setSearchTerm(e.target.value)} type="text" placeholder="Hızlı filtrele..." className="px-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none text-sm w-72 focus:ring-4 focus:ring-blue-100" />
                  <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl text-xs font-black shadow-lg transition-all active:scale-95 uppercase tracking-widest"> + Veri Ekle </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                    <tr>
                      <th className="px-8 py-6">Ülke</th>
                      <th className="px-8 py-6">Nüfus</th>
                      <th className="px-8 py-6">Kaynak</th>
                      <th className="px-8 py-6 text-right">Eylemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm font-medium">
                    {filteredData.map((row) => (
                      <tr key={row.id} className={`hover:bg-blue-50/50 transition-all ${row.refugees > 1000000 ? 'bg-red-50/20' : ''}`}>
                        <td className="px-8 py-6 font-bold text-slate-700 text-lg">{row.country}</td>
                        <td className={`px-8 py-6 font-black text-xl ${row.refugees > 1000000 ? 'text-red-600' : 'text-blue-600'}`}>{row.refugees.toLocaleString()}</td>
                        <td className="px-8 py-6">
                           <span className={`px-4 py-2 rounded-full text-[9px] font-black uppercase ${row.isApi ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{row.isApi ? 'API' : 'MANUEL'}</span>
                        </td>
                        <td className="px-8 py-6 text-right flex justify-end gap-2">
                          <button onClick={() => openEditModal(row)} className="bg-slate-100 text-slate-600 px-3 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-slate-200">Düzenle</button>
                          <button onClick={() => handleDelete(row.id)} className="bg-red-50 text-red-600 px-3 py-2 rounded-xl text-[10px] font-black hover:bg-red-600 hover:text-white">Sil</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-10 pb-20">
            <div className="bg-white p-10 rounded-[40px] shadow-xl border border-slate-100">
              <h3 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-widest flex items-center gap-3">📊 Nüfus Yoğunluğu (Analiz)</h3>
              <div className="space-y-6">
                {migrationData.slice(0, 10).map((item) => (
                  <div key={item.id}>
                    <div className="flex justify-between text-xs font-bold uppercase text-slate-500 mb-2">{item.country} <span className="text-slate-800">{item.refugees.toLocaleString()}</span></div>
                    <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ease-out ${item.refugees > 1000000 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${(item.refugees / maxRefugees) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {migrationData.map((item) => (
                <div key={item.id} className="bg-white p-8 rounded-[32px] shadow-md border-l-8 border-l-blue-500">
                   <p className="font-black text-slate-800 uppercase mb-4">{item.country}</p>
                   <p className="text-slate-600 italic text-sm bg-slate-50 p-4 rounded-2xl">"{item.note}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* MODAL FORM */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-[48px] shadow-2xl w-full max-w-lg p-12">
            <h3 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tighter">{editingItem ? 'KAYDI GÜNCELLE' : 'YENİ VERİ GİRİŞİ'}</h3>
            <form onSubmit={handleSave} className="space-y-6">
              <input value={newCountry} onChange={(e) => setNewCountry(e.target.value)} required type="text" className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none font-bold" placeholder="Ülke İsmi" />
              <input value={newPopulation} onChange={(e) => setNewPopulation(e.target.value)} required type="number" className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none font-bold" placeholder="Nüfus" />
              <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none font-bold" rows={3} placeholder="Analiz notu..."></textarea>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={closeModal} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-3xl font-black uppercase text-xs">Vazgeç</button>
                <button type="submit" className="flex-1 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase text-xs">{editingItem ? 'GÜNCELLE' : 'KAYDET'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
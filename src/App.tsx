import { useState, useEffect } from 'react';
import { db } from './dbService';
import { Cliente, Pet, Vacina, Atendimento, SupabaseConfig } from './types';
import Dashboard from './components/Dashboard';
import ClientesPets from './components/ClientesPets';
import Vacinas from './components/Vacinas';
import BanhoTosa from './components/BanhoTosa';
import SupabaseConfigTab from './components/SupabaseConfigTab';
import { LayoutDashboard, Users, Syringe, Scissors, Database, Settings, ShieldCheck, HelpCircle, RefreshCw, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [vacinas, setVacinas] = useState<Vacina[]>([]);
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [dbConfig, setDbConfig] = useState<SupabaseConfig>(db.getConfig());
  const [loading, setLoading] = useState(true);

  // Load all data from dbService
  const loadAllData = async () => {
    setLoading(true);
    try {
      const dataClientes = await db.getClientes();
      const dataPets = await db.getPets();
      const dataVacinas = await db.getVacinas();
      const dataAtendimentos = await db.getAtendimentos();

      setClientes(dataClientes);
      setPets(dataPets);
      setVacinas(dataVacinas);
      setAtendimentos(dataAtendimentos);
      setDbConfig(db.getConfig());
    } catch (err) {
      console.error('Falha ao sincronizar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleConfigChanged = () => {
    loadAllData();
  };

  // --- CLIENTES CRUD ACTION TRIGGERS ---
  const handleAddCliente = async (newCliente: Omit<Cliente, 'id'>) => {
    await db.insertCliente(newCliente);
    await loadAllData();
  };

  const handleUpdateCliente = async (id: string, updates: Partial<Cliente>) => {
    await db.updateCliente(id, updates);
    await loadAllData();
  };

  const handleDeleteCliente = async (id: string) => {
    await db.deleteCliente(id);
    await loadAllData();
  };

  // --- PETS CRUD ACTION TRIGGERS ---
  const handleAddPet = async (newPet: Omit<Pet, 'id'>) => {
    await db.insertPet(newPet);
    await loadAllData();
  };

  const handleUpdatePet = async (id: string, updates: Partial<Pet>) => {
    await db.updatePet(id, updates);
    await loadAllData();
  };

  const handleDeletePet = async (id: string) => {
    await db.deletePet(id);
    await loadAllData();
  };

  // --- VACINAS CRUD ACTION TRIGGERS ---
  const handleAddVacina = async (newVacina: Omit<Vacina, 'id'>) => {
    await db.insertVacina(newVacina);
    await loadAllData();
  };

  const handleUpdateVacina = async (id: string, updates: Partial<Vacina>) => {
    await db.updateVacina(id, updates);
    await loadAllData();
  };

  const handleDeleteVacina = async (id: string) => {
    await db.deleteVacina(id);
    await loadAllData();
  };

  // --- ATENDIMENTOS CRUD ACTION TRIGGERS ---
  const handleAddAtendimento = async (newAtendimento: Omit<Atendimento, 'id'>) => {
    await db.insertAtendimento(newAtendimento);
    await loadAllData();
  };

  const handleUpdateAtendimento = async (id: string, updates: Partial<Atendimento>) => {
    await db.updateAtendimento(id, updates);
    await loadAllData();
  };

  const handleDeleteAtendimento = async (id: string) => {
    await db.deleteAtendimento(id);
    await loadAllData();
  };

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#1A1A1A] flex flex-col font-sans select-none">
      
      {/* BARRA DE NAVEGAÇÃO SUPERIOR */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E1DB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo / Marca */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#4A5D4E] rounded-full flex items-center justify-center text-white font-serif italic text-lg shadow-sm">
              P
            </div>
            <div>
              <h1 className="font-serif italic text-2xl tracking-tight leading-none text-[#1A1A1A]">Paws & Co.</h1>
              <p className="text-[9px] uppercase tracking-widest text-[#998B7A] mt-1 font-semibold">Luxury Pet Management</p>
            </div>
          </div>

          {/* Abas Principais em Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`pb-1 text-[11px] uppercase tracking-widest font-semibold transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#998B7A] hover:text-[#1A1A1A]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('clientes')}
              className={`pb-1 text-[11px] uppercase tracking-widest font-semibold transition-all cursor-pointer ${
                activeTab === 'clientes' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#998B7A] hover:text-[#1A1A1A]'
              }`}
            >
              Clientes e Animais
            </button>
            <button
              onClick={() => setActiveTab('vacinas')}
              className={`pb-1 text-[11px] uppercase tracking-widest font-semibold transition-all cursor-pointer ${
                activeTab === 'vacinas' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#998B7A] hover:text-[#1A1A1A]'
              }`}
            >
              Vacinas e Saúde
            </button>
            <button
              onClick={() => setActiveTab('banho')}
              className={`pb-1 text-[11px] uppercase tracking-widest font-semibold transition-all cursor-pointer ${
                activeTab === 'banho' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#998B7A] hover:text-[#1A1A1A]'
              }`}
            >
              Banho e Tosa
            </button>
            <button
              onClick={() => setActiveTab('supabase')}
              className={`pb-1 text-[11px] uppercase tracking-widest font-semibold transition-all cursor-pointer ${
                activeTab === 'supabase' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#998B7A] hover:text-[#1A1A1A]'
              }`}
            >
              Configurações
            </button>
          </nav>

          {/* Status do Supabase na Direita */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#E5E1DB]/60 rounded text-[9px] text-[#4A5D4E] uppercase font-bold tracking-widest">
              <span className={`w-1.5 h-1.5 rounded-full ${dbConfig.isConnected ? 'bg-[#4A5D4E]' : 'bg-[#998B7A]'}`}></span>
              {dbConfig.isConnected ? 'Criptografia Ativa' : 'Modo Seguro Local'}
            </div>
            
            <button
              onClick={loadAllData}
              title="Sincronizar"
              disabled={loading}
              className="px-4 py-2 border border-[#1A1A1A] text-[10px] uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white bg-transparent transition-colors cursor-pointer flex items-center gap-1.5 font-medium"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Sincronizando...' : 'Sincronizar'}
            </button>
          </div>

        </div>
      </header>

      {/* BANNER DE AVISO DE CLOUD SYNC */}
      {!dbConfig.isConnected && (
        <div className="bg-[#E5E1DB] border-b border-[#998B7A]/30 text-[11px] text-[#1A1A1A] py-2.5 px-4 font-mono">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#998B7A]" />
              Você está rodando no Modo de Segurança Local. Para persistir na nuvem do Supabase, configure suas chaves do banco de dados na aba de Configuração!
            </span>
            <button
              onClick={() => setActiveTab('supabase')}
              className="font-bold underline text-[#4A5D4E] hover:text-[#1A1A1A] text-left cursor-pointer uppercase tracking-widest text-[10px]"
            >
              Configurar Supabase &rarr;
            </button>
          </div>
        </div>
      )}

      {/* MOBILE HEADER/NAVIGATION BAR (Visto em telas pequenas) */}
      <div className="md:hidden bg-white border-b border-[#E5E1DB] p-2 overflow-x-auto flex gap-1.5 scrollbar-none sticky top-16 z-30">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-shrink-0 py-1.5 px-3.5 text-[10px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] bg-transparent hover:text-[#1A1A1A]'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('clientes')}
          className={`flex-shrink-0 py-1.5 px-3.5 text-[10px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
            activeTab === 'clientes' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] bg-transparent hover:text-[#1A1A1A]'
          }`}
        >
          Clientes
        </button>
        <button
          onClick={() => setActiveTab('vacinas')}
          className={`flex-shrink-0 py-1.5 px-3.5 text-[10px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
            activeTab === 'vacinas' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] bg-transparent hover:text-[#1A1A1A]'
          }`}
        >
          Vacinas
        </button>
        <button
          onClick={() => setActiveTab('banho')}
          className={`flex-shrink-0 py-1.5 px-3.5 text-[10px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
            activeTab === 'banho' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] bg-transparent hover:text-[#1A1A1A]'
          }`}
        >
          Banho/Tosa
        </button>
        <button
          onClick={() => setActiveTab('supabase')}
          className={`flex-shrink-0 py-1.5 px-3.5 text-[10px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
            activeTab === 'supabase' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] bg-transparent hover:text-[#1A1A1A]'
          }`}
        >
          Supabase
        </button>
      </div>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {loading && clientes.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-8 h-8 text-[#4A5D4E] animate-spin" />
            <p className="text-[10px] uppercase tracking-widest text-[#998B7A] font-bold">Sincronizando com as políticas RLS do Supabase...</p>
          </div>
        ) : (
          <div>
            {activeTab === 'dashboard' && (
              <Dashboard
                clientes={clientes}
                pets={pets}
                vacinas={vacinas}
                atendimentos={atendimentos}
                onNavigate={(module) => setActiveTab(module)}
              />
            )}

            {activeTab === 'clientes' && (
              <ClientesPets
                clientes={clientes}
                pets={pets}
                onAddCliente={handleAddCliente}
                onUpdateCliente={handleUpdateCliente}
                onDeleteCliente={handleDeleteCliente}
                onAddPet={handleAddPet}
                onUpdatePet={handleUpdatePet}
                onDeletePet={handleDeletePet}
              />
            )}

            {activeTab === 'vacinas' && (
              <Vacinas
                clientes={clientes}
                pets={pets}
                vacinas={vacinas}
                onAddVacina={handleAddVacina}
                onUpdateVacina={handleUpdateVacina}
                onDeleteVacina={handleDeleteVacina}
              />
            )}

            {activeTab === 'banho' && (
              <BanhoTosa
                clientes={clientes}
                pets={pets}
                atendimentos={atendimentos}
                onAddAtendimento={handleAddAtendimento}
                onUpdateAtendimento={handleUpdateAtendimento}
                onDeleteAtendimento={handleDeleteAtendimento}
              />
            )}

            {activeTab === 'supabase' && (
              <SupabaseConfigTab onConfigChange={handleConfigChanged} />
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-[#E5E1DB] py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-widest text-[#998B7A]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4A5D4E]" />
            <span>Toda governança de prontuários está protegida pelas políticas RLS do Supabase e LGPD.</span>
          </div>
          <div>
            <span>© 2026 Paws & Co. • Todos os direitos reservados.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

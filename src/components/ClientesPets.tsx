import React, { useState } from 'react';
import { Cliente, Pet } from '../types';
import { Users, UserPlus, Search, Dog, Cat, Eye, AlertTriangle, Plus, Trash2, Edit2, Check, X, Calendar, Weight } from 'lucide-react';

interface ClientesPetsProps {
  clientes: Cliente[];
  pets: Pet[];
  onAddCliente: (c: Omit<Cliente, 'id'>) => Promise<void>;
  onUpdateCliente: (id: string, updates: Partial<Cliente>) => Promise<void>;
  onDeleteCliente: (id: string) => Promise<void>;
  onAddPet: (p: Omit<Pet, 'id'>) => Promise<void>;
  onUpdatePet: (id: string, updates: Partial<Pet>) => Promise<void>;
  onDeletePet: (id: string) => Promise<void>;
}

export default function ClientesPets({
  clientes,
  pets,
  onAddCliente,
  onUpdateCliente,
  onDeleteCliente,
  onAddPet,
  onUpdatePet,
  onDeletePet
}: ClientesPetsProps) {
  // State
  const [selectedClientId, setSelectedClientId] = useState<string>(clientes[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Forms states
  const [isAddingCliente, setIsAddingCliente] = useState(false);
  const [editingClienteId, setEditingClienteId] = useState<string | null>(null);
  
  // New Client Fields
  const [nomeCliente, setNomeCliente] = useState('');
  const [emailCliente, setEmailCliente] = useState('');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [enderecoCliente, setEnderecoCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');

  // New Pet Fields
  const [isAddingPet, setIsAddingPet] = useState(false);
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [nomePet, setNomePet] = useState('');
  const [especiePet, setEspeciePet] = useState<'cachorro' | 'gato'>('cachorro');
  const [racaPet, setRacaPet] = useState('');
  const [nascimentoPet, setNascimentoPet] = useState('');
  const [pesoPet, setPesoPet] = useState('');
  const [sexoPet, setSexoPet] = useState<'macho' | 'femea'>('macho');
  const [observacoesPet, setObservacoesPet] = useState('');

  // Active client details
  const activeCliente = clientes.find(c => c.id === selectedClientId) || clientes[0];
  const activeClientId = activeCliente?.id;

  // Search filtered clients
  const filtrados = clientes.filter(c => 
    c.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.telefone.includes(searchQuery)
  );

  // Pets of active client
  const petsDoCliente = pets.filter(p => p.cliente_id === activeClientId);

  // Handlers
  const handleCreateCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeCliente.trim() || !telefoneCliente.trim()) return;
    
    await onAddCliente({
      nome: nomeCliente,
      email: emailCliente || 'Não informado',
      telefone: telefoneCliente,
      endereco: enderecoCliente,
      cpf: cpfCliente
    });

    // Reset Form
    setNomeCliente('');
    setEmailCliente('');
    setTelefoneCliente('');
    setEnderecoCliente('');
    setCpfCliente('');
    setIsAddingCliente(false);
  };

  const handleCreatePet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomePet.trim() || !activeClientId) return;

    await onAddPet({
      cliente_id: activeClientId,
      nome: nomePet,
      especie: especiePet,
      raca: racaPet || 'SRD',
      data_nascimento: nascimentoPet || new Date().toISOString().split('T')[0],
      peso: pesoPet ? Number(pesoPet) : undefined,
      sexo: sexoPet,
      observacoes: observacoesPet
    });

    // Reset Form
    setNomePet('');
    setEspeciePet('cachorro');
    setRacaPet('');
    setNascimentoPet('');
    setPesoPet('');
    setSexoPet('macho');
    setObservacoesPet('');
    setIsAddingPet(false);
  };

  const startEditCliente = (c: Cliente) => {
    setEditingClienteId(c.id);
    setNomeCliente(c.nome);
    setEmailCliente(c.email);
    setTelefoneCliente(c.telefone);
    setEnderecoCliente(c.endereco || '');
    setCpfCliente(c.cpf || '');
  };

  const handleUpdateClienteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClienteId) return;
    await onUpdateCliente(editingClienteId, {
      nome: nomeCliente,
      email: emailCliente,
      telefone: telefoneCliente,
      endereco: enderecoCliente,
      cpf: cpfCliente
    });
    setEditingClienteId(null);
    // Reset forms
    setNomeCliente('');
    setEmailCliente('');
    setTelefoneCliente('');
    setEnderecoCliente('');
    setCpfCliente('');
  };

  const startEditPet = (p: Pet) => {
    setEditingPetId(p.id);
    setNomePet(p.nome);
    setEspeciePet(p.especie);
    setRacaPet(p.raca);
    setNascimentoPet(p.data_nascimento);
    setPesoPet(p.peso ? String(p.peso) : '');
    setSexoPet(p.sexo);
    setObservacoesPet(p.observacoes || '');
    setIsAddingPet(true); // Open panel with pre-filled fields
  };

  const handleUpdatePetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPetId) return;
    await onUpdatePet(editingPetId, {
      nome: nomePet,
      especie: especiePet,
      raca: racaPet,
      data_nascimento: nascimentoPet,
      peso: pesoPet ? Number(pesoPet) : undefined,
      sexo: sexoPet,
      observacoes: observacoesPet
    });
    setEditingPetId(null);
    setIsAddingPet(false);
    // Reset fields
    setNomePet('');
    setEspeciePet('cachorro');
    setRacaPet('');
    setNascimentoPet('');
    setPesoPet('');
    setSexoPet('macho');
    setObservacoesPet('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* COLUNA ESQUERDA: LISTA DE CLIENTES */}
      <div className="lg:col-span-5 bg-white border border-[#E5E1DB] p-5 space-y-5">
        
        {/* Topo da Pesquisa e Adicionar */}
        <div className="flex justify-between items-center gap-2">
          <h3 className="font-serif text-lg italic text-[#1A1A1A] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#998B7A]" /> Tutores e Clientes
          </h3>
          <button
            type="button"
            onClick={() => {
              setEditingClienteId(null);
              setIsAddingCliente(!isAddingCliente);
              setIsAddingPet(false);
            }}
            className="inline-flex items-center gap-1.5 bg-[#4A5D4E] hover:bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest py-2 px-4 transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Novo
          </button>
        </div>

        {/* Input Pesquisa */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#998B7A]" />
          <input
            type="text"
            placeholder="Pesquisar tutor por nome, fone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] transition-colors font-medium font-sans text-[#1A1A1A]"
          />
        </div>

        {/* Formulário Novo / Editar Cliente */}
        {(isAddingCliente || editingClienteId) && (
          <form className="p-4 bg-[#F8F5F2] border border-[#E5E1DB] space-y-3" onSubmit={editingClienteId ? handleUpdateClienteSubmit : handleCreateCliente}>
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E1DB]">
              <h4 className="font-serif italic text-sm text-[#1A1A1A]">
                {editingClienteId ? 'Editar Cliente' : 'Cadastrar Tutor'}
              </h4>
              <button 
                type="button" 
                onClick={() => {
                  setIsAddingCliente(false);
                  setEditingClienteId(null);
                }} 
                className="text-[#998B7A] hover:text-[#1A1A1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">NOME COMPLETO</label>
                <input
                  type="text"
                  required
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  placeholder="Ex: Maria Santos"
                  className="w-full text-xs px-2.5 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">TELEFONE</label>
                <input
                  type="text"
                  required
                  value={telefoneCliente}
                  onChange={(e) => setTelefoneCliente(e.target.value)}
                  placeholder="Ex: (11) 99999-9999"
                  className="w-full text-xs px-2.5 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">CPF / CNPJ</label>
                <input
                  type="text"
                  value={cpfCliente}
                  onChange={(e) => setCpfCliente(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full text-xs px-2.5 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A]"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">E-MAIL</label>
                <input
                  type="email"
                  value={emailCliente}
                  onChange={(e) => setEmailCliente(e.target.value)}
                  placeholder="maria@email.com"
                  className="w-full text-xs px-2.5 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A]"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">ENDEREÇO</label>
                <input
                  type="text"
                  value={enderecoCliente}
                  onChange={(e) => setEnderecoCliente(e.target.value)}
                  placeholder="Rua, número, apto - Cidade"
                  className="w-full text-xs px-2.5 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1A1A1A] hover:bg-[#4A5D4E] text-white font-bold text-[10px] uppercase tracking-widest py-2.5 cursor-pointer transition-colors"
            >
              {editingClienteId ? 'Confirmar Alterações' : 'Cadastrar Tutor'}
            </button>
          </form>
        )}

        {/* Lista de Registros */}
        <div className="space-y-2 overflow-y-auto max-h-[460px] pr-1">
          {filtrados.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#998B7A] border border-dashed border-[#E5E1DB] font-serif italic">
              Nenhum tutor encontrado com o filtro atual.
            </div>
          ) : (
            filtrados.map((cliente) => {
              const petCount = pets.filter(p => p.cliente_id === cliente.id).length;
              const isSelected = activeClientId === cliente.id;
              
              return (
                <div
                  key={cliente.id}
                  onClick={() => {
                    setSelectedClientId(cliente.id);
                    setIsAddingPet(false);
                    setEditingPetId(null);
                  }}
                  className={`p-4 border text-xs text-left cursor-pointer transition-all flex justify-between items-center ${
                    isSelected 
                      ? 'bg-[#F1EDE9] border-[#1A1A1A]' 
                      : 'bg-white border-[#E5E1DB] hover:bg-[#F8F5F2]'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-bold text-[#1A1A1A] font-serif italic text-sm">{cliente.nome}</p>
                    <p className="text-[10px] text-[#998B7A] uppercase tracking-wider font-mono">Telefone: {cliente.telefone}</p>
                    <p className="text-[10px] text-[#4A5D4E] font-bold uppercase tracking-widest">{petCount} {petCount === 1 ? 'animal' : 'animais'} cadastrado(s)</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Editar Tutor"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditCliente(cliente);
                      }}
                      className="p-2 text-[#998B7A] hover:text-[#1A1A1A] rounded-md"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Excluir Tutor"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Tem certeza que deseja excluir o tutor ${cliente.nome}? Isso apagará todos os seus animais, vacinas e agendamentos!`)) {
                          onDeleteCliente(cliente.id);
                        }
                      }}
                      className="p-2 text-[#998B7A] hover:text-red-800 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* COLUNA DIREITA: DETALHES DO TUTOR E SEUS PETS */}
      <div className="lg:col-span-7 space-y-6">
        
        {activeCliente ? (
          <div className="bg-white border border-[#E5E1DB] p-6 space-y-6">
            
            {/* Cabeçalho Tutor */}
            <div className="border-b border-[#E5E1DB] pb-5 flex justify-between items-start flex-wrap gap-4">
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase text-[#998B7A] tracking-widest block font-sans">Perfil do Tutor</span>
                <h3 className="text-2xl font-serif italic text-[#1A1A1A] tracking-tight leading-none">{activeCliente.nome}</h3>
                <div className="flex flex-wrap gap-y-1 gap-x-4 text-xs text-[#998B7A] pt-2 font-mono">
                  <span><strong>E-mail:</strong> {activeCliente.email || 'N/I'}</span>
                  <span><strong>Fone:</strong> {activeCliente.telefone}</span>
                  {activeCliente.cpf && <span><strong>CPF:</strong> {activeCliente.cpf}</span>}
                </div>
                {activeCliente.endereco && (
                  <p className="text-[11px] text-[#998B7A] font-mono mt-1"><strong>Endereço:</strong> {activeCliente.endereco}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPetId(null);
                  setIsAddingPet(!isAddingPet);
                  // Clear pet fields
                  setNomePet('');
                  setRacaPet('');
                  setNascimentoPet('');
                  setPesoPet('');
                  setObservacoesPet('');
                }}
                className="inline-flex items-center gap-1.5 bg-[#4A5D4E] hover:bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest py-2 px-4 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar Animal
              </button>
            </div>

            {/* Formulário Pet */}
            {isAddingPet && (
              <form onSubmit={editingPetId ? handleUpdatePetSubmit : handleCreatePet} className="p-5 bg-[#F8F5F2] border border-[#E5E1DB] space-y-4 text-xs">
                <div className="flex justify-between items-center border-b border-[#E5E1DB] pb-3">
                  <h4 className="font-serif italic text-sm text-[#1A1A1A]">
                    {editingPetId ? 'Editar Informações do Animal' : 'Registrar Novo Cachorro ou Gato'}
                  </h4>
                  <button type="button" onClick={() => { setIsAddingPet(false); setEditingPetId(null); }} className="text-[#998B7A] hover:text-[#1A1A1A]">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">NOME DO ANIMAL</label>
                    <input
                      type="text"
                      required
                      value={nomePet}
                      onChange={(e) => setNomePet(e.target.value)}
                      placeholder="Ex: Billy"
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">ESPÉCIE</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEspeciePet('cachorro')}
                        className={`flex-1 py-1.5 border font-semibold flex items-center justify-center gap-1 text-[11px] uppercase tracking-wider cursor-pointer ${
                          especiePet === 'cachorro' ? 'bg-[#4A5D4E] text-white border-[#4A5D4E]' : 'bg-white text-[#998B7A] border-[#E5E1DB]'
                        }`}
                      >
                        <Dog className="w-3.5 h-3.5" /> Cão
                      </button>
                      <button
                        type="button"
                        onClick={() => setEspeciePet('gato')}
                        className={`flex-1 py-1.5 border font-semibold flex items-center justify-center gap-1 text-[11px] uppercase tracking-wider cursor-pointer ${
                          especiePet === 'gato' ? 'bg-[#4A5D4E] text-white border-[#4A5D4E]' : 'bg-white text-[#998B7A] border-[#E5E1DB]'
                        }`}
                      >
                        <Cat className="w-3.5 h-3.5" /> Gato
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">RAÇA</label>
                    <input
                      type="text"
                      value={racaPet}
                      onChange={(e) => setRacaPet(e.target.value)}
                      placeholder="Ex: Shih Tzu, Persa..."
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">SEXO</label>
                    <select
                      value={sexoPet}
                      onChange={(e) => setSexoPet(e.target.value as 'macho' | 'femea')}
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    >
                      <option value="macho">Macho</option>
                      <option value="femea">Fêmea</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">PESO (KG)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={pesoPet}
                      onChange={(e) => setPesoPet(e.target.value)}
                      placeholder="Ex: 8.5"
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">DATA NASCIMENTO</label>
                    <input
                      type="date"
                      value={nascimentoPet}
                      onChange={(e) => setNascimentoPet(e.target.value)}
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[9px] font-bold text-[#998B7A] mb-1 uppercase tracking-widest">OBSERVAÇÕES E ALERGIAS</label>
                    <textarea
                      value={observacoesPet}
                      onChange={(e) => setObservacoesPet(e.target.value)}
                      placeholder="Recomendações importantes, temperamento, restrições..."
                      rows={2}
                      className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => { setIsAddingPet(false); setEditingPetId(null); }}
                    className="bg-white border border-[#E5E1DB] text-[#998B7A] hover:bg-[#F8F5F2] font-bold text-[10px] uppercase tracking-widest py-2 px-4 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-[#1A1A1A] hover:bg-[#4A5D4E] text-white font-bold text-[10px] uppercase tracking-widest py-2 px-4 transition-colors cursor-pointer"
                  >
                    {editingPetId ? 'Atualizar Pet' : 'Adicionar Animal'}
                  </button>
                </div>
              </form>
            )}

            {/* Lista dos Pets Registrados */}
            <div className="space-y-4">
              <h4 className="font-serif text-sm italic text-[#1A1A1A] flex items-center gap-1.5">
                <Dog className="w-4 h-4 text-[#998B7A]" /> Animais Vinculados
              </h4>

              {petsDoCliente.length === 0 ? (
                <div className="p-12 text-center text-xs text-[#998B7A] border border-dashed border-[#E5E1DB] bg-[#F8F5F2] font-serif italic space-y-1">
                  <p>Nenhum pet cadastrado para este tutor ainda.</p>
                  <p className="text-[10px] font-sans font-normal uppercase tracking-wider text-[#998B7A]/70">Clique no botão "Adicionar Animal" para cadastrar cachorros ou gatos.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {petsDoCliente.map((pet) => (
                    <div 
                      key={pet.id} 
                      className={`p-4 border flex flex-col justify-between hover:border-[#1A1A1A] ${
                        pet.especie === 'gato' ? 'bg-[#F8F5F2] border-[#E5E1DB] text-[#1A1A1A]' : 'bg-white border-[#E5E1DB] text-[#1A1A1A]'
                      } transition-colors`}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <span className={`w-9 h-9 rounded-full flex items-center justify-center font-serif italic font-bold text-sm ${
                              pet.especie === 'gato' ? 'bg-[#E5E1DB] text-[#998B7A]' : 'bg-[#F1EDE9] text-[#4A5D4E]'
                            }`}>
                              {pet.nome.substring(0, 1)}
                            </span>
                            <div>
                              <h5 className="font-serif font-bold text-base text-[#1A1A1A] leading-tight italic">{pet.nome}</h5>
                              <span className="text-[9px] uppercase tracking-wider bg-white border border-[#E5E1DB] px-1.5 py-0.5 text-[#998B7A] font-semibold">{pet.raca}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditPet(pet)}
                              className="p-1.5 text-[#998B7A] hover:text-[#1A1A1A] rounded-md hover:bg-white border border-transparent hover:border-[#E5E1DB]"
                              title="Editar Informações do Pet"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Deseja mesmo remover o pet ${pet.nome}? Isso removerá histórico de vacinas e atendimentos também!`)) {
                                  onDeletePet(pet.id);
                                }
                              }}
                              className="p-1.5 text-[#998B7A] hover:text-red-800 rounded-md hover:bg-white border border-transparent hover:border-[#E5E1DB]"
                              title="Remover Pet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px] uppercase tracking-wider text-[#998B7A] pt-3 border-t border-[#E5E1DB] font-mono">
                          <div className="col-span-2 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#998B7A]" />
                            <span>Nasceu: <strong className="text-[#1A1A1A]">{new Date(pet.data_nascimento).toLocaleDateString('pt-BR')}</strong></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Weight className="w-3.5 h-3.5 text-[#998B7A]" />
                            <span>Peso: <strong className="text-[#1A1A1A]">{pet.peso ? `${pet.peso} kg` : 'N/I'}</strong></span>
                          </div>
                          <div>
                            <span>Sexo: <strong className="text-[#1A1A1A] capitalize">{pet.sexo}</strong></span>
                          </div>
                        </div>

                        {pet.observacoes && (
                          <div className="p-3 bg-[#F8F5F2] border border-[#E5E1DB] text-[10px] text-[#1A1A1A] leading-normal mt-2">
                            <p className="font-bold text-[9px] uppercase tracking-widest text-[#998B7A] mb-1 font-sans">Nota de Conduta / Alergias</p>
                            {pet.observacoes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="p-16 text-center text-xs text-[#998B7A] border border-[#E5E1DB] bg-white flex flex-col items-center justify-center space-y-3 font-serif italic">
            <Users className="w-10 h-10 text-[#998B7A]" />
            <p className="font-bold text-lg text-[#1A1A1A]">Nenhum cliente selecionado</p>
            <p className="font-sans font-normal uppercase tracking-wider text-[10px] text-[#998B7A]/80">Selecione um tutor na lista à esquerda ou cadastre um novo para gerenciar prontuários e animais.</p>
          </div>
        )}

      </div>

    </div>
  );
}

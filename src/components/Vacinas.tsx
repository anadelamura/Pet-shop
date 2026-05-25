import React, { useState } from 'react';
import { Cliente, Pet, Vacina } from '../types';
import { Syringe, Search, Filter, Plus, Calendar, Trash2, Edit2, CheckCircle, AlertCircle, X, ShieldAlert, BadgeInfo } from 'lucide-react';

interface VacinasProps {
  clientes: Cliente[];
  pets: Pet[];
  vacinas: Vacina[];
  onAddVacina: (v: Omit<Vacina, 'id'>) => Promise<void>;
  onUpdateVacina: (id: string, updates: Partial<Vacina>) => Promise<void>;
  onDeleteVacina: (id: string) => Promise<void>;
}

export default function Vacinas({
  clientes,
  pets,
  vacinas,
  onAddVacina,
  onUpdateVacina,
  onDeleteVacina
}: VacinasProps) {
  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'vencidos' | 'em_dia'>('todos');
  const [isAddingVacina, setIsAddingVacina] = useState(false);
  const [editingVacinaId, setEditingVacinaId] = useState<string | null>(null);

  // Form Fields
  const [selectedPetId, setSelectedPetId] = useState('');
  const [nomeVacina, setNomeVacina] = useState('');
  const [dataAplicacao, setDataAplicacao] = useState(new Date().toISOString().split('T')[0]);
  const [dataProxima, setDataProxima] = useState('');
  const [lote, setLote] = useState('');
  const [veterinario, setVeterinario] = useState('');
  const [observacoes, setObservacoes] = useState('');

  // Fetch Pet Info Helper
  const getPetData = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return { nome: 'Desconhecido', especie: 'outro', raca: 'S/D', tutorId: '', tutorNome: 'Desconhecido' };
    const client = clientes.find(c => c.id === pet.cliente_id);
    return {
      nome: pet.nome,
      especie: pet.especie,
      raca: pet.raca,
      tutorId: pet.cliente_id,
      tutorNome: client ? client.nome : 'Sem tutor'
    };
  };

  // Determine Vaccine Status
  const getVaccineStatus = (vacina: Vacina) => {
    if (!vacina.data_proxima) return 'em_dia';
    const today = new Date().toISOString().split('T')[0];
    return vacina.data_proxima <= today ? 'vencido' : 'em_dia';
  };

  // Filter Vaccine list
  const filteredVacinas = vacinas.filter(v => {
    const pet = getPetData(v.pet_id);
    const matchesSearch = 
      pet.nome.toLowerCase().includes(searchQuery.toLowerCase()) || 
      v.nome_vacina.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (v.veterinario && v.veterinario.toLowerCase().includes(searchQuery.toLowerCase()));

    const status = getVaccineStatus(v);
    const matchesStatus = statusFilter === 'todos' || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleCreateVacina = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !nomeVacina.trim() || !dataAplicacao) return;

    await onAddVacina({
      pet_id: selectedPetId,
      nome_vacina: nomeVacina,
      data_aplicacao: dataAplicacao,
      data_proxima: dataProxima || undefined,
      lote: lote || undefined,
      veterinario: veterinario || undefined,
      observacoes: observacoes || undefined
    });

    // Reset Form
    setSelectedPetId('');
    setNomeVacina('');
    setDataAplicacao(new Date().toISOString().split('T')[0]);
    setDataProxima('');
    setLote('');
    setVeterinario('');
    setObservacoes('');
    setIsAddingVacina(false);
  };

  const startEditVacina = (v: Vacina) => {
    setEditingVacinaId(v.id);
    setSelectedPetId(v.pet_id);
    setNomeVacina(v.nome_vacina);
    setDataAplicacao(v.data_aplicacao);
    setDataProxima(v.data_proxima || '');
    setLote(v.lote || '');
    setVeterinario(v.veterinario || '');
    setObservacoes(v.observacoes || '');
    setIsAddingVacina(true);
  };

  const handleUpdateVacinaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVacinaId) return;

    await onUpdateVacina(editingVacinaId, {
      pet_id: selectedPetId,
      nome_vacina: nomeVacina,
      data_aplicacao: dataAplicacao,
      data_proxima: dataProxima || undefined,
      lote: lote || undefined,
      veterinario: veterinario || undefined,
      observacoes: observacoes || undefined
    });

    // Reset
    setEditingVacinaId(null);
    setIsAddingVacina(false);
    setSelectedPetId('');
    setNomeVacina('');
    setDataAplicacao(new Date().toISOString().split('T')[0]);
    setDataProxima('');
    setLote('');
    setVeterinario('');
    setObservacoes('');
  };

  return (
    <div className="space-y-6">
      
      {/* Top action and Filters */}
      <div className="bg-white p-6 border border-[#E5E1DB] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-serif text-lg italic text-[#1A1A1A] flex items-center gap-2">
            <Syringe className="w-5 h-5 text-[#998B7A]" /> Prontuário e Cadastro de Vacinas
          </h3>
          <p className="text-xs text-[#998B7A]">Imunização preventiva e relatórios de doses de reforço anual de cães e gatos.</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex border border-[#E5E1DB] bg-white p-1 text-[10px] uppercase font-bold tracking-wider">
            <button
              onClick={() => setStatusFilter('todos')}
              className={`px-3 py-1.5 transition-colors cursor-pointer ${statusFilter === 'todos' ? 'bg-[#1A1A1A] text-white' : 'text-[#998B7A] hover:text-[#1A1A1A]'}`}
            >
              Todos
            </button>
            <button
              onClick={() => setStatusFilter('vencidos')}
              className={`px-3 py-1.5 transition-colors cursor-pointer ${statusFilter === 'vencidos' ? 'bg-red-800 text-white' : 'text-[#998B7A] hover:text-[#1A1A1A]'}`}
            >
              Atrasadas
            </button>
            <button
              onClick={() => setStatusFilter('em_dia')}
              className={`px-3 py-1.5 transition-colors cursor-pointer ${statusFilter === 'em_dia' ? 'bg-[#4A5D4E] text-white' : 'text-[#998B7A] hover:text-[#1A1A1A]'}`}
            >
              Em Dia
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingVacinaId(null);
              setIsAddingVacina(!isAddingVacina);
            }}
            className="bg-[#4A5D4E] hover:bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest py-2 px-4 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Registrar Vacina
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* FORMULÁRIO DE VACINAÇÃO */}
        {isAddingVacina && (
          <div className="bg-white p-5 border border-[#E5E1DB] lg:col-span-1 h-fit space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E1DB] pb-3">
              <h4 className="font-serif italic text-sm text-[#1A1A1A]">
                {editingVacinaId ? 'Editar Vacinação' : 'Lançar Aplicação'}
              </h4>
              <button 
                type="button" 
                onClick={() => { setIsAddingVacina(false); setEditingVacinaId(null); }} 
                className="text-[#998B7A] hover:text-[#1A1A1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={editingVacinaId ? handleUpdateVacinaSubmit : handleCreateVacina} className="space-y-4 text-xs">
              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">SELECIONE O PET DO SHOP</label>
                <select
                  required
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                >
                  <option value="">-- Escolha um Animal --</option>
                  {pets.map((p) => {
                    const tutorName = clientes.find(c => c.id === p.cliente_id)?.nome || 'Sem tutor';
                    return (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.especie === 'cachorro' ? 'Cão' : 'Gato'} • {p.raca}) — Tutor: {tutorName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">NOME DA VACINA</label>
                <input
                  type="text"
                  required
                  value={nomeVacina}
                  onChange={(e) => setNomeVacina(e.target.value)}
                  placeholder="Ex: Antirrábica, Múltipla V10, Tríplice Felina"
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">DATA DE APLICAÇÃO</label>
                  <input
                    type="date"
                    required
                    value={dataAplicacao}
                    onChange={(e) => setDataAplicacao(e.target.value)}
                    className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">REFORÇO (PRÓXIMA)</label>
                  <input
                    type="date"
                    value={dataProxima}
                    onChange={(e) => setDataProxima(e.target.value)}
                    className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">LOTE</label>
                  <input
                    type="text"
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                    placeholder="Ex: L-481"
                    className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">VETERINÁRIO</label>
                  <input
                    type="text"
                    value={veterinario}
                    onChange={(e) => setVeterinario(e.target.value)}
                    placeholder="Ex: Dr. Leandro"
                    className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">OBSERVAÇÕES ADICIONAIS</label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Contraindicações ou reações percebidas..."
                  rows={2}
                  className="w-full p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-[#4A5D4E] text-white font-bold text-[10px] uppercase tracking-widest py-2.5 cursor-pointer transition-colors"
              >
                {editingVacinaId ? 'Salvar Edição' : 'Lançar Aplicação'}
              </button>
            </form>
          </div>
        )}

        {/* TABELA / LISTAGEM DAS VACINAS */}
        <div className={`bg-white border border-[#E5E1DB] p-6 ${isAddingVacina ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          
          {/* Caixa de Busca interna */}
          <div className="mb-4 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#998B7A]" />
            <input
              type="text"
              placeholder="Pesquisar por vacina, pet ou veterinário..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-[#E5E1DB] text-[#998B7A] uppercase tracking-widest text-[9px] font-bold">
                  <th className="py-2.5">Animal / Tutor</th>
                  <th className="py-2.5">Vacina</th>
                  <th className="py-2.5">Aplicação</th>
                  <th className="py-2.5">Próxima Dose</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-right font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1DB] text-[#1A1A1A]">
                {filteredVacinas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#998B7A] font-serif italic">
                      Nenhum registro de vacinação encontrado com os critérios de busca.
                    </td>
                  </tr>
                ) : (
                  filteredVacinas.map((v) => {
                    const pet = getPetData(v.pet_id);
                    const status = getVaccineStatus(v);
                    
                    return (
                      <tr key={v.id} className="hover:bg-[#F8F5F2] transition-colors">
                        <td className="py-3">
                          <div>
                            <span className="font-serif font-bold italic text-[#1A1A1A] text-sm">{pet.nome}</span>
                            <span className="text-[10px] text-[#998B7A] block uppercase tracking-wider font-mono">Tutor: {pet.tutorNome}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <div>
                            <span className="text-[#1A1A1A] font-bold uppercase tracking-wide text-[11px]">{v.nome_vacina}</span>
                            {v.lote && <span className="text-[9px] block text-[#998B7A] font-mono">Lote: {v.lote}</span>}
                          </div>
                        </td>
                        <td className="py-3 text-[#998B7A] font-mono">
                          {new Date(v.data_aplicacao).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3">
                          {v.data_proxima ? (
                            <div className="flex items-center gap-1 font-mono text-[#1A1A1A]">
                              <Calendar className="w-3.5 h-3.5 text-[#998B7A]" />
                              <span>{new Date(v.data_proxima).toLocaleDateString('pt-BR')}</span>
                            </div>
                          ) : (
                            <span className="text-[#998B7A] text-[11px] font-normal italic font-serif">Dose Única</span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          {status === 'vencido' ? (
                            <span className="inline-block px-2.5 py-0.5 border border-red-800 text-[10px] font-bold bg-white text-red-800 uppercase tracking-widest font-mono">
                              Vencida
                            </span>
                          ) : (
                            <span className="inline-block px-2.5 py-0.5 border border-[#4A5D4E] text-[10px] font-bold bg-white text-[#4A5D4E] uppercase tracking-widest font-mono">
                              Em Dia
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditVacina(v)}
                              className="p-1.5 text-[#998B7A] hover:text-[#1A1A1A]"
                              title="Editar Vacina"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('Tem certeza que deseja apagar essa entrada de vacinação?')) {
                                  onDeleteVacina(v.id);
                                }
                              }}
                              className="p-1.5 text-[#998B7A] hover:text-red-800"
                              title="Excluir entrada"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Lembrete de Instruções de Vacinas */}
          <div className="mt-8 p-5 bg-[#E5E1DB] border border-[#E5E1DB] text-xs text-[#1A1A1A] leading-relaxed">
            <h5 className="font-serif italic text-sm text-[#1A1A1A] flex items-center gap-1.5 mb-2">
              <ShieldAlert className="w-4 h-4 text-[#4A5D4E]" /> Diretrizes de Imunidade:
            </h5>
            <p className="mb-2"><strong>Cães (Caninos):</strong> A vacina múltipla anual (V8 ou V10) e a dose antirrábica requerem monitorização fixa anual para animais domésticos hospedados em hotéis ou frequentadores de banho e tosa.</p>
            <p><strong>Gatos (Felinos):</strong> A vacina tríplice felina (V3 ou V4) previne rinotraqueíte, calicivirose e panleucopenia felina essencial antes de qualquer agenda de corte de garras ou tosa de pelagem alta.</p>
          </div>

        </div>

      </div>

    </div>
  );
}

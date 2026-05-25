import React, { useState } from 'react';
import { Cliente, Pet, Atendimento } from '../types';
import { CalendarClock, Search, Plus, DollarSign, Clock, CheckCircle, Play, Sparkles, X, Trash2, Edit2, Info, RefreshCw } from 'lucide-react';

interface BanhoTosaProps {
  clientes: Cliente[];
  pets: Pet[];
  atendimentos: Atendimento[];
  onAddAtendimento: (a: Omit<Atendimento, 'id'>) => Promise<void>;
  onUpdateAtendimento: (id: string, updates: Partial<Atendimento>) => Promise<void>;
  onDeleteAtendimento: (id: string) => Promise<void>;
}

export default function BanhoTosa({
  clientes,
  pets,
  atendimentos,
  onAddAtendimento,
  onUpdateAtendimento,
  onDeleteAtendimento
}: BanhoTosaProps) {
  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'agendado' | 'em_andamento' | 'concluido' | 'cancelado'>('todos');
  const [typeFilter, setTypeFilter] = useState<'todos' | 'banho' | 'tosa' | 'banho_e_tosa' | 'outros'>('todos');
  const [isAddingAtendimento, setIsAddingAtendimento] = useState(false);
  const [editingAtendimentoId, setEditingAtendimentoId] = useState<string | null>(null);

  // Form Fields
  const [selectedPetId, setSelectedPetId] = useState('');
  const [dataHora, setDataHora] = useState('');
  const [tipoServico, setTipoServico] = useState<'banho' | 'tosa' | 'banho_e_tosa' | 'outros'>('banho');
  const [valor, setValor] = useState('');
  const [status, setStatus] = useState<'agendado' | 'em_andamento' | 'concluido' | 'cancelado'>('agendado');
  const [observacoes, setObservacoes] = useState('');

  // Fetch Pet / Owner details
  const getPetData = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return { nome: 'Desconhecido', especie: 'outro', raca: 'SRD', tutor: 'Desconhecido' };
    const cliente = clientes.find(c => c.id === pet.cliente_id);
    return {
      nome: pet.nome,
      especie: pet.especie,
      raca: pet.raca,
      tutor: cliente ? cliente.nome : 'Sem tutor'
    };
  };

  // Status transitions
  const handleNextStatus = async (item: Atendimento) => {
    let next: 'agendado' | 'em_andamento' | 'concluido' | 'cancelado' = 'agendado';
    if (item.status === 'agendado') next = 'em_andamento';
    else if (item.status === 'em_andamento') next = 'concluido';
    else return; // already finished

    await onUpdateAtendimento(item.id, { status: next });
  };

  const handleCancelStatus = async (item: Atendimento) => {
    await onUpdateAtendimento(item.id, { status: 'cancelado' });
  };

  // Submit Handler
  const handleCreateAtendimento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !dataHora || !valor) return;

    await onAddAtendimento({
      pet_id: selectedPetId,
      data_hora: dataHora,
      tipo: tipoServico,
      valor: Number(valor),
      status,
      observacoes: observacoes || undefined
    });

    // Reset Form
    setSelectedPetId('');
    setDataHora('');
    setTipoServico('banho');
    setValor('');
    setStatus('agendado');
    setObservacoes('');
    setIsAddingAtendimento(false);
  };

  const startEditAtendimento = (a: Atendimento) => {
    setEditingAtendimentoId(a.id);
    setSelectedPetId(a.pet_id);
    setDataHora(a.data_hora);
    setTipoServico(a.tipo);
    setValor(String(a.valor));
    setStatus(a.status);
    setObservacoes(a.observacoes || '');
    setIsAddingAtendimento(true);
  };

  const handleUpdateAtendimentoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAtendimentoId) return;

    await onUpdateAtendimento(editingAtendimentoId, {
      pet_id: selectedPetId,
      data_hora: dataHora,
      tipo: tipoServico,
      valor: Number(valor),
      status,
      observacoes: observacoes || undefined
    });

    // Reset
    setEditingAtendimentoId(null);
    setIsAddingAtendimento(false);
    setSelectedPetId('');
    setDataHora('');
    setTipoServico('banho');
    setValor('');
    setStatus('agendado');
    setObservacoes('');
  };

  // Filter Atendimentos
  const filteredAtendimentos = atendimentos.filter((a) => {
    const pet = getPetData(a.pet_id);
    const matchesSearch = 
      pet.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.tutor.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'todos' || a.status === statusFilter;
    const matchesType = typeFilter === 'todos' || a.tipo === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Analytics for the list
  const totalFilteredValue = filteredAtendimentos.reduce((sum, item) => sum + Number(item.valor), 0);

  return (
    <div className="space-y-6">
      
      {/* Mini Stats e Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-[#E5E1DB] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-[#998B7A] uppercase tracking-widest font-sans block">A Fila Hoje</span>
            <h4 className="text-2xl font-serif italic text-[#1A1A1A] tracking-tight leading-none">
              {atendimentos.filter(a => a.status === 'agendado' || a.status === 'em_andamento').length} Ativos
            </h4>
          </div>
          <CalendarClock className="w-6 h-6 text-[#998B7A]" />
        </div>

        <div className="p-5 bg-[#F8F5F2] border border-[#E5E1DB] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-[#998B7A] uppercase tracking-widest font-sans block">Faturamento Concluído</span>
            <h4 className="text-2xl font-serif italic text-[#4A5D4E] tracking-tight leading-none">
              R$ {atendimentos.filter(a => a.status === 'concluido').reduce((sum, item) => sum + Number(item.valor), 0).toFixed(2)}
            </h4>
          </div>
          <DollarSign className="w-6 h-6 text-[#4A5D4E]" />
        </div>

        <div className="p-5 bg-white border border-[#E5E1DB] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-[#998B7A] uppercase tracking-widest font-sans block">Filtro Ativo (Soma)</span>
            <h4 className="text-2xl font-serif italic text-stone-800 tracking-tight leading-none">
              R$ {totalFilteredValue.toFixed(2)} <span className="text-xs font-sans text-[#998B7A] font-normal uppercase tracking-wider">({filteredAtendimentos.length} Itens)</span>
            </h4>
          </div>
          <Sparkles className="w-6 h-6 text-[#998B7A]" />
        </div>
      </div>

      {/* Ações, Formulário e Lista */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* FORMULÁRIO DE AGENDAMENTO (ESQUERDA) */}
        {isAddingAtendimento && (
          <div className="bg-white p-5 border border-[#E5E1DB] lg:col-span-1 h-fit space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E1DB] pb-3">
              <h4 className="font-serif italic text-sm text-[#1A1A1A]">
                {editingAtendimentoId ? 'Editar Agendamento' : 'Agendar Banho/Tosa'}
              </h4>
              <button 
                type="button" 
                onClick={() => { setIsAddingAtendimento(false); setEditingAtendimentoId(null); }} 
                className="text-[#998B7A] hover:text-[#1A1A1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={editingAtendimentoId ? handleUpdateAtendimentoSubmit : handleCreateAtendimento} className="space-y-4 text-xs">
              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">PET DO PACIENTE</label>
                <select
                  required
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                >
                  <option value="">-- Escolha um Pet --</option>
                  {pets.map((p) => {
                    const tutor = clientes.find(c => c.id === p.cliente_id)?.nome || 'Sem tutor';
                    return (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.especie === 'cachorro' ? 'Cão' : 'Gato'} • {p.raca}) — {tutor}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">DATA E HORA DO SERVIÇO</label>
                <input
                  type="datetime-local"
                  required
                  value={dataHora}
                  onChange={(e) => setDataHora(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">TIPO DE ATENDIMENTO</label>
                <select
                  value={tipoServico}
                  onChange={(e) => setTipoServico(e.target.value as any)}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                >
                  <option value="banho">Apenas Banho</option>
                  <option value="tosa">Apenas Tosa</option>
                  <option value="banho_e_tosa">Banho e Tosa Completo</option>
                  <option value="outros">Outros Serviços</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">VALOR ESTIMADO (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="Ex: 80.00"
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">STATUS INICIAL</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                >
                  <option value="agendado">Agendado (Programado)</option>
                  <option value="em_andamento">Em Andamento (Pet na Mesa)</option>
                  <option value="concluido">Concluído (Entregue e Pago)</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-[#998B7A] mb-1.5 uppercase tracking-widest">DETALHES OU RECOMENDAÇÃO</label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Ex: Tosa higiênica, perfume suave, secagem com algodão..."
                  rows={2}
                  className="w-full p-2.5 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-[#4A5D4E] text-white font-bold text-[10px] uppercase tracking-widest py-2.5 cursor-pointer transition-colors"
              >
                {editingAtendimentoId ? 'Gravar Alterações' : 'Confirmar Agenda'}
              </button>
            </form>
          </div>
        )}

        {/* LISTAGEM PRINCIPAL (DIREITA) */}
        <div className={`bg-white border border-[#E5E1DB] p-6 ${isAddingAtendimento ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
          
          {/* Cabeçalho Atividade */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h3 className="font-serif italic text-lg text-[#1A1A1A]">
              Painel de Operações Banho & Tosa
            </h3>

            {!isAddingAtendimento && (
              <button
                type="button"
                onClick={() => {
                  setEditingAtendimentoId(null);
                  setIsAddingAtendimento(true);
                  // Clear form
                  setSelectedPetId('');
                  setDataHora('');
                  setTipoServico('banho');
                  setValor('');
                  setStatus('agendado');
                  setObservacoes('');
                }}
                className="bg-[#4A5D4E] hover:bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest py-2 px-4 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Agendamento
              </button>
            )}
          </div>

          {/* Filtros Internos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-xs">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#998B7A]" />
              <input
                type="text"
                placeholder="Busca por nome de pet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-8 pr-2 py-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
              />
            </div>

            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="w-full text-xs p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
              >
                <option value="todos">Todos os Serviços</option>
                <option value="banho">Apenas Banho</option>
                <option value="tosa">Apenas Tosa</option>
                <option value="banho_e_tosa">Banho e Tosa Completo</option>
                <option value="outros">Outros Serviços</option>
              </select>
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full text-xs p-2 bg-white border border-[#E5E1DB] focus:outline-hidden text-[#1A1A1A]"
              >
                <option value="todos">Todos os Status</option>
                <option value="agendado">Agendado</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {/* Lista de Atendimentos */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAtendimentos.length === 0 ? (
              <div className="col-span-full p-12 text-center text-xs text-[#998B7A] border border-dashed border-[#E5E1DB] bg-[#F8F5F2] font-serif italic">
                Sem correspondência com os filtros de status e espécie selecionados.
              </div>
            ) : (
              filteredAtendimentos.map((a) => {
                const pet = getPetData(a.pet_id);
                
                return (
                  <div key={a.id} className="p-4 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-colors flex flex-col justify-between text-xs space-y-3">
                    
                    {/* Linha 1: Pet e Status */}
                    <div className="flex justify-between items-start gap-2 border-b border-[#E5E1DB] pb-3">
                      <div>
                        <h4 className="font-serif font-bold text-base text-[#1A1A1A] leading-tight italic">{pet.nome}</h4>
                        <span className="text-[10px] text-[#998B7A] font-mono block uppercase tracking-wider">Tutor: {pet.tutor} • {pet.raca}</span>
                      </div>

                      <span className={`px-2 py-0.5 border text-[9px] font-bold uppercase tracking-widest ${
                        a.status === 'concluido' ? 'border-[#4A5D4E] text-[#4A5D4E] bg-[#F8F5F2]' :
                        a.status === 'em_andamento' ? 'border-sky-800 text-sky-800 bg-white animate-pulse' :
                        a.status === 'cancelado' ? 'border-[#998B7A] text-[#998B7A] bg-[#F8F5F2] line-through' : 'border-amber-800 text-amber-800 bg-white'
                      }`}>
                        {a.status === 'concluido' ? 'Concluído' :
                         a.status === 'em_andamento' ? 'No Banho' :
                         a.status === 'cancelado' ? 'Cancelado' : 'Agendado'}
                      </span>
                    </div>

                    {/* Linha 2: Informações de Data, Preço, Tipo */}
                    <div className="space-y-2 bg-[#F8F5F2] p-3 border border-[#E5E1DB]">
                      <p className="flex items-center gap-1.5 text-[#1A1A1A] font-mono text-[10px]">
                        <Clock className="w-3.5 h-3.5 text-[#998B7A]" />
                        <span>{new Date(a.data_hora).toLocaleDateString('pt-BR')} às {new Date(a.data_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </p>
                      
                      <p className="text-[#1A1A1A] font-bold uppercase text-[9px] tracking-widest pt-1 border-t border-[#E5E1DB]">
                        {a.tipo.replace('_', ' ')} • <span className="text-[#4A5D4E] font-bold font-mono">R$ {Number(a.valor).toFixed(2)}</span>
                      </p>

                      {a.observacoes && (
                        <p className="text-[10px] text-[#998B7A] pt-1 leading-normal italic font-serif">
                          "{a.observacoes}"
                        </p>
                      )}
                    </div>

                    {/* Linha 3: Controles Avançados Rápidos */}
                    <div className="flex justify-between items-center pt-2 flex-wrap gap-2 border-t border-dashed border-[#E5E1DB]">
                      <div className="flex gap-1.5">
                        {a.status !== 'concluido' && a.status !== 'cancelado' && (
                          <button
                            type="button"
                            onClick={() => handleNextStatus(a)}
                            className="inline-flex items-center gap-1 bg-[#4A5D4E] hover:bg-[#1A1A1A] text-white font-bold text-[9px] uppercase tracking-widest py-1.5 px-3 transition-colors cursor-pointer"
                            title="Avançar Status de Atendimento"
                          >
                            <RefreshCw className="w-3 h-3" />
                            {a.status === 'agendado' ? 'Atender Pet' : 'Entregar Pet'}
                          </button>
                        )}
                        
                        {a.status !== 'concluido' && a.status !== 'cancelado' && (
                          <button
                            type="button"
                            onClick={() => handleCancelStatus(a)}
                            className="px-2 py-1 border border-[#E5E1DB] text-[#998B7A] hover:bg-[#F8F5F2] text-[9px] font-bold uppercase tracking-widest cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>

                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => startEditAtendimento(a)}
                          className="p-1.5 text-[#998B7A] hover:text-[#1A1A1A] border border-transparent hover:border-[#E5E1DB]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Deletar esse atendimento do histórico?')) {
                              onDeleteAtendimento(a.id);
                            }
                          }}
                          className="p-1.5 text-[#998B7A] hover:text-red-800 border border-transparent hover:border-[#E5E1DB]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

          <div className="flex gap-3 items-start bg-[#E5E1DB] p-5 border border-[#E5E1DB] mt-6">
            <Info className="w-4 h-4 text-[#4A5D4E] flex-shrink-0 mt-0.5" />
            <span className="text-[11px] text-[#1A1A1A] leading-relaxed">
              <strong>Como funciona a fila rápida?</strong> Clique no botão <strong>"Atender Pet"</strong> para iniciar o banho. O status mudará para "Em Andamento". Clique em <strong>"Entregar Pet"</strong> quando finalizar para salvar como "Concluido" e registrar o faturamento.
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}

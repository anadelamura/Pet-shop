import { Cliente, Pet, Vacina, Atendimento } from '../types';
import { Users, Dog, Cat, Syringe, CalendarClock, DollarSign, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  clientes: Cliente[];
  pets: Pet[];
  vacinas: Vacina[];
  atendimentos: Atendimento[];
  onNavigate: (module: string) => void;
}

export default function Dashboard({ clientes, pets, vacinas, atendimentos, onNavigate }: DashboardProps) {
  // Calculations
  const totalClientes = clientes.length;
  const totalPets = pets.length;
  const totalCaes = pets.filter((p) => p.especie === 'cachorro').length;
  const totalGatos = pets.filter((p) => p.especie === 'gato').length;

  // Revenue
  const totalReceitaConcluida = atendimentos
    .filter((a) => a.status === 'concluido')
    .reduce((sum, current) => sum + Number(current.valor), 0);

  const totalReceitaPrevista = atendimentos
    .filter((a) => a.status === 'agendado' || a.status === 'em_andamento')
    .reduce((sum, current) => sum + Number(current.valor), 0);

  // Vaccines
  // In a real application, we see which vaccines are past or near current date.
  // Let's check some logic: if data_proxima is set and exists, we can compare it to now.
  const todayStr = new Date().toISOString().split('T')[0];
  const vacinasProximasOuVencidas = vacinas.filter((v) => {
    if (!v.data_proxima) return false;
    return v.data_proxima <= todayStr;
  });

  // Services breakdown
  const atendimentosAgendados = atendimentos.filter(a => a.status === 'agendado').length;
  const atendimentosEmAndamento = atendimentos.filter(a => a.status === 'em_andamento').length;

  // Let's fetch client name and pet name for easier rendering
  const getPetDetails = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return { nome: 'Desconhecido', especie: 'outro', raca: 'SRD', cliente: 'Desconhecido' };
    const cliente = clientes.find(c => c.id === pet.cliente_id);
    return {
      nome: pet.nome,
      especie: pet.especie,
      raca: pet.raca,
      cliente: cliente ? cliente.nome : 'Sem tutor cadastrado'
    };
  };

  // Dog vs Cat distribution bar metrics
  const caoPercentage = totalPets > 0 ? Math.round((totalCaes / totalPets) * 100) : 0;
  const gatoPercentage = totalPets > 0 ? Math.round((totalGatos / totalPets) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* 1. Quadros de Resumo Rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Clientes */}
        <div 
          onClick={() => onNavigate('clientes')}
          className="p-6 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-colors cursor-pointer flex items-center justify-between group"
        >
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#998B7A] block leading-none">Total Clientes</span>
            <h4 className="font-serif text-4xl text-[#1A1A1A] mt-2">{totalClientes}</h4>
            <span className="text-[10px] uppercase tracking-widest text-[#4A5D4E] group-hover:underline flex items-center gap-1 mt-3">Gerenciar &rarr;</span>
          </div>
          <div className="w-10 h-10 bg-[#F1EDE9] text-[#1A1A1A] rounded-full flex items-center justify-center">
            <Users className="w-5 h-5 text-[#998B7A]" />
          </div>
        </div>

        {/* Pets */}
        <div 
          onClick={() => onNavigate('clientes')}
          className="p-6 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-colors cursor-pointer flex items-center justify-between group"
        >
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#998B7A] block leading-none">Animais Ativos</span>
            <h4 className="font-serif text-4xl text-[#1A1A1A] mt-2">{totalPets}</h4>
            <div className="flex gap-2 text-[10px] uppercase tracking-tighter text-[#998B7A] mt-3 font-mono">
              <span className="flex items-center gap-0.5"><Dog className="w-3 h-3 text-[#4A5D4E]" /> {totalCaes} Cães</span>
              <span>•</span>
              <span className="flex items-center gap-0.5"><Cat className="w-3 h-3 text-[#998B7A]" /> {totalGatos} Gatos</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-[#F1EDE9] text-[#1A1A1A] rounded-full flex items-center justify-center">
            <Dog className="w-5 h-5 text-[#998B7A]" />
          </div>
        </div>

        {/* Banho & Tosa */}
        <div 
          onClick={() => onNavigate('banho')}
          className="p-6 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-colors cursor-pointer flex items-center justify-between group"
        >
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#998B7A] block leading-none">Serviços Hoje</span>
            <h4 className="font-serif text-4xl text-[#1A1A1A] mt-2">{atendimentosAgendados + atendimentosEmAndamento}</h4>
            <div className="flex gap-2 text-[10px] uppercase tracking-tighter text-[#998B7A] mt-3 font-mono">
              <span className="text-[#998B7A]">{atendimentosAgendados} Agendados</span>
              <span>•</span>
              <span className="text-[#4A5D4E] font-semibold">{atendimentosEmAndamento} Em Curso</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-[#F1EDE9] text-[#1A1A1A] rounded-full flex items-center justify-center">
            <CalendarClock className="w-5 h-5 text-[#998B7A]" />
          </div>
        </div>

        {/* Faturamento */}
        <div className="p-6 bg-[#4A5D4E] text-white border border-[#4A5D4E] flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 block leading-none">Receita (Hoje)</span>
            <h4 className="font-serif text-3xl mt-2">R$ {totalReceitaConcluida.toFixed(2)}</h4>
            <span className="text-[9px] font-mono block opacity-60 mt-3 uppercase tracking-wider">R$ {totalReceitaPrevista.toFixed(2)} previstos</span>
          </div>
        </div>
      </div>

      {/* 2. Grades de Relatório e Distribuição */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Distribuição por Espécie */}
        <div className="bg-white p-6 border border-[#E5E1DB] flex flex-col justify-between lg:col-span-4">
          <div>
            <h3 className="font-serif text-xl italic text-[#1A1A1A]">Distribuição</h3>
            <p className="text-[10px] uppercase tracking-widest text-[#998B7A] mt-1">Breakdown de cães e gatos cadastrados.</p>
            
            {totalPets === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-xs text-[#998B7A] font-serif italic">
                Nenhum animal cadastrado
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div>
                  <div className="flex justify-between text-[11px] uppercase tracking-wider text-[#1A1A1A] font-bold mb-1.5">
                    <span className="flex items-center gap-1.5"><Dog className="w-3.5 h-3.5 text-[#998B7A]" /> Cães</span>
                    <span className="font-mono">{caoPercentage}%</span>
                  </div>
                  <div className="w-full bg-[#F1EDE9] h-2">
                    <div className="bg-[#4A5D4E] h-full transition-all duration-500" style={{ width: `${caoPercentage}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] uppercase tracking-wider text-[#1A1A1A] font-bold mb-1.5">
                    <span className="flex items-center gap-1.5"><Cat className="w-3.5 h-3.5 text-[#998B7A]" /> Gatos</span>
                    <span className="font-mono">{gatoPercentage}%</span>
                  </div>
                  <div className="w-full bg-[#F1EDE9] h-2">
                    <div className="bg-[#998B7A] h-full transition-all duration-500" style={{ width: `${gatoPercentage}%` }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#E5E1DB] p-5 border border-[#E5E1DB] mt-8 text-xs text-[#1A1A1A]">
            <span className="font-bold uppercase tracking-widest text-[9px] text-[#998B7A] flex items-center gap-1.5 mb-1.5 font-sans">
              <Syringe className="w-3.5 h-3.5 text-[#4A5D4E]" /> Lembrete de Vacinas
            </span>
            <p className="leading-relaxed">
              Existem <strong className="font-serif font-bold text-sm text-[#1A1A1A]">{vacinasProximasOuVencidas.length}</strong> doses de reforço próximas ou atrasadas no arquivo.
            </p>
          </div>
        </div>

        {/* Próximos Banho & Tosa Agenda */}
        <div className="bg-white p-6 border border-[#E5E1DB] lg:col-span-8">
          <div className="flex justify-between items-baseline border-b border-[#E5E1DB] pb-3 mb-6">
            <div>
              <h3 className="font-serif text-xl italic text-[#1A1A1A]">Fila de Atendimento</h3>
              <p className="text-[10px] uppercase tracking-widest text-[#998B7A] mt-1">Serviços programados ou em execução para hoje.</p>
            </div>
            <button 
              onClick={() => onNavigate('banho')}
              className="text-[10px] uppercase tracking-widest font-bold text-[#4A5D4E] hover:underline"
            >
              Ver Agenda Completa &rarr;
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
            {atendimentos.filter(a => a.status !== 'concluido' && a.status !== 'cancelado').length === 0 ? (
              <div className="p-12 text-center text-xs text-[#998B7A] border border-dashed border-[#E5E1DB] font-serif italic">
                Todos os serviços de hoje foram concluídos. Nenhuma atividade pendente.
              </div>
            ) : (
              atendimentos
                .filter(a => a.status !== 'concluido' && a.status !== 'cancelado')
                .slice(0, 5)
                .map((atendimento) => {
                  const pet = getPetDetails(atendimento.pet_id);
                  return (
                    <div key={atendimento.id} className="p-4 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-colors flex justify-between items-center text-xs">
                      <div className="flex items-center gap-4">
                        <span className={`w-10 h-10 rounded-full flex items-center justify-center font-serif text-lg ${
                          pet.especie === 'gato' ? 'bg-[#F1EDE9] text-[#998B7A]' : 'bg-[#E5E1DB] text-[#4A5D4E]'
                        }`}>
                          {pet.nome.substring(0, 1)}
                        </span>
                        <div>
                          <p className="font-bold text-[#1A1A1A] text-sm font-serif italic">
                            {pet.nome}{' '}
                            <span className="font-sans font-normal text-[#998B7A] text-[11px] uppercase tracking-wider">({pet.raca})</span>
                          </p>
                          <p className="text-[10px] text-[#998B7A] uppercase tracking-wider mt-0.5">Tutor: {pet.cliente}</p>
                          <p className="text-[10px] text-[#4A5D4E] font-bold mt-1 uppercase tracking-widest">
                            {atendimento.tipo.replace('_', ' ')} • R$ {Number(atendimento.valor).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <p className="font-mono text-[11px] text-[#1A1A1A] font-bold flex items-center gap-1 justify-end">
                          <Clock className="w-3.5 h-3.5 text-[#998B7A]" />
                          {new Date(atendimento.data_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <span className={`inline-block px-2.5 py-0.5 text-[9px] uppercase tracking-widest font-bold border ${
                          atendimento.status === 'em_andamento' ? 'bg-[#4A5D4E] text-white border-[#4A5D4E]' : 'bg-white text-[#998B7A] border-[#E5E1DB]'
                        }`}>
                          {atendimento.status === 'em_andamento' ? 'Na Mesa / Em Banho' : 'Agendado'}
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>

      {/* 3. Alertas de Vacinação Críticos */}
      <div className="bg-white p-6 border border-[#E5E1DB]">
        <div className="flex justify-between items-baseline border-b border-[#E5E1DB] pb-3 mb-6">
          <div>
            <h3 className="font-serif text-xl italic text-[#1A1A1A] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#998B7A]" /> Alertas de Imunidade
            </h3>
            <p className="text-[10px] uppercase tracking-widest text-[#998B7A] mt-1">Reforços pendentes ou atrasados para contato emergencial.</p>
          </div>
          <button 
            onClick={() => onNavigate('vacinas')}
            className="text-[10px] uppercase tracking-widest text-[#4A5D4E] hover:underline font-bold"
          >
            Ver Calendário de Doses &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vacinasProximasOuVencidas.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-[#998B7A] bg-[#F8F5F2] border border-[#E5E1DB] font-serif italic">
              Nenhuma vacina pendente no momento. Prontuários totalmente em dia.
            </div>
          ) : (
            vacinasProximasOuVencidas.slice(0, 6).map((vacina) => {
              const pet = getPetDetails(vacina.pet_id);
              return (
                <div key={vacina.id} className="p-5 bg-white border border-[#E5E1DB] hover:border-[#1A1A1A] transition-all space-y-3 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-serif font-bold text-base text-[#1A1A1A] italic">{pet.nome}</h4>
                      <p className="text-[10px] uppercase tracking-widest text-[#998B7A] mt-0.5">Tutor: {pet.cliente}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-red-800 text-white text-[9px] font-bold uppercase tracking-widest">
                      Atrasada
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#E5E1DB]">
                    <p className="font-bold text-[#1A1A1A] uppercase tracking-wide text-[11px]">{vacina.nome_vacina}</p>
                    <p className="text-[10px] text-[#998B7A] mt-1">Reforço programado para: <strong className="text-red-800 font-mono font-bold">{vacina.data_proxima ? new Date(vacina.data_proxima).toLocaleDateString('pt-BR') : 'Sem data'}</strong></p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

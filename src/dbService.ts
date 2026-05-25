import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Cliente, Pet, Vacina, Atendimento, SupabaseConfig } from './types';

// Initial Mock Data to ensure the preview works beautifully even before Supabase is connected
const INITIAL_CLIENTES: Cliente[] = [
  { id: 'c1', nome: 'Mariana Silva', email: 'mariana.silva@email.com', telefone: '(11) 98765-4321', endereco: 'Av. Paulista, 1200 - São Paulo', cpf: '123.456.789-00' },
  { id: 'c2', nome: 'Carlos Eduardo Souza', email: 'carlinhos.souza@gmail.com', telefone: '(11) 99887-7665', endereco: 'Rua das Flores, 45 - Campinas', cpf: '321.654.987-11' },
  { id: 'c3', nome: 'Ana Beatriz Costa', email: 'anabea.costa@hotmail.com', telefone: '(21) 97766-5544', endereco: 'Rua Copacabana, 800 - Rio de Janeiro', cpf: '456.123.789-22' }
];

const INITIAL_PETS: Pet[] = [
  { id: 'p1', cliente_id: 'c1', nome: 'Bolinha', especie: 'cachorro', raca: 'Poodle', data_nascimento: '2021-03-12', peso: 5.4, sexo: 'femea', observacoes: 'Um pouco assustada com sopradores rápidos. Prefere água morna.' },
  { id: 'p2', cliente_id: 'c2', nome: 'Thor', especie: 'cachorro', raca: 'Golden Retriever', data_nascimento: '2020-07-22', peso: 32.5, sexo: 'macho', observacoes: 'Altamente dócil. Adora petiscos de fígado. Pelagem espessa.' },
  { id: 'p3', cliente_id: 'c3', nome: 'Mingau', especie: 'gato', raca: 'Persa', data_nascimento: '2022-01-05', peso: 4.1, sexo: 'macho', observacoes: 'Muito calmo, mas não gosta que mexam muito na cauda.' },
  { id: 'p4', cliente_id: 'c1', nome: 'Luna', especie: 'gato', raca: 'Vira-lata (SRD)', data_nascimento: '2023-05-18', peso: 3.2, sexo: 'femea', observacoes: 'Muito curiosa, adora brincar com bolinhas de papel.' }
];

const INITIAL_VACINAS: Vacina[] = [
  { id: 'v1', pet_id: 'p1', nome_vacina: 'Múltipla V10', data_aplicacao: '2025-10-15', data_proxima: '2026-10-15', lote: 'V10-998A', veterinario: 'Dra. Sandra Lima', observacoes: 'Dose anual aplicada sem reações alergicas.' },
  { id: 'v2', pet_id: 'p1', nome_vacina: 'Antirrábica', data_aplicacao: '2025-10-15', data_proxima: '2026-10-15', lote: 'AR-2025-X', veterinario: 'Dra. Sandra Lima', observacoes: 'Reforço antirrábico anual.' },
  { id: 'v3', pet_id: 'p2', nome_vacina: 'Antirrábica', data_aplicacao: '2025-08-14', data_proxima: '2026-08-14', lote: 'AR-2025-Y', veterinario: 'Dr. Roberto Duarte', observacoes: 'Sem sensibilidade pós-vacinal.' },
  { id: 'v4', pet_id: 'p3', nome_vacina: 'Tríplice Felina V3', data_aplicacao: '2025-11-20', data_proxima: '2026-11-20', lote: 'TF-445B', veterinario: 'Dra. Camila Alves', observacoes: 'Prevenção de rinotraqueíte, calicivirose e panleucopenia.' }
];

const INITIAL_ATENDIMENTOS: Atendimento[] = [
  { id: 'a1', pet_id: 'p1', data_hora: '2026-05-19T10:00', tipo: 'banho_e_tosa', valor: 120.00, status: 'concluido', observacoes: 'Corte higiênico e remoção de nós. Unhas aparadas.' },
  { id: 'a2', pet_id: 'p2', data_hora: '2026-05-21T14:30', tipo: 'banho', valor: 95.00, status: 'em_andamento', observacoes: 'Secagem completa e escovação profunda de subpelo.' },
  { id: 'a3', pet_id: 'p3', data_hora: '2026-05-22T09:00', tipo: 'banho', valor: 70.00, status: 'agendado', observacoes: 'Escovação delicada. Se estressar, suspender o processo.' },
  { id: 'a4', pet_id: 'p4', data_hora: '2026-05-23T11:00', tipo: 'banho_e_tosa', valor: 110.00, status: 'agendado', observacoes: 'Tosa padrão da raça solicitada.' }
];

class DatabaseService {
  private client: SupabaseClient | null = null;
  private config: SupabaseConfig = {
    url: '',
    anonKey: '',
    isConnected: false,
    isUsingLocalFallback: true
  };

  constructor() {
    this.initialize();
  }

  // Set up initial configuration, checking environment variables
  private initialize() {
    const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
    const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
    
    // Check if there are saved settings in LocalStorage first
    const savedUrl = localStorage.getItem('supabase_url');
    const savedKey = localStorage.getItem('supabase_key');

    const finalUrl = savedUrl || envUrl;
    const finalKey = savedKey || envKey;

    if (finalUrl && finalKey) {
      try {
        this.client = createClient(finalUrl, finalKey);
        this.config = {
          url: finalUrl,
          anonKey: finalKey,
          isConnected: true,
          isUsingLocalFallback: false
        };
      } catch (err) {
        console.error('Falha ao instanciar Supabase Client:', err);
        this.config = {
          url: finalUrl,
          anonKey: finalKey,
          isConnected: false,
          isUsingLocalFallback: true
        };
      }
    } else {
      this.config = {
        url: '',
        anonKey: '',
        isConnected: false,
        isUsingLocalFallback: true
      };
    }

    // Initialize LocalStorage structures if empty
    if (!localStorage.getItem('petshop_clientes')) {
      localStorage.setItem('petshop_clientes', JSON.stringify(INITIAL_CLIENTES));
    }
    if (!localStorage.getItem('petshop_pets')) {
      localStorage.setItem('petshop_pets', JSON.stringify(INITIAL_PETS));
    }
    if (!localStorage.getItem('petshop_vacinas')) {
      localStorage.setItem('petshop_vacinas', JSON.stringify(INITIAL_VACINAS));
    }
    if (!localStorage.getItem('petshop_atendimentos')) {
      localStorage.setItem('petshop_atendimentos', JSON.stringify(INITIAL_ATENDIMENTOS));
    }
  }

  public getConfig(): SupabaseConfig {
    return { ...this.config };
  }

  // Manual save settings in-app
  public saveConfig(url: string, anonKey: string): SupabaseConfig {
    if (url && anonKey) {
      localStorage.setItem('supabase_url', url);
      localStorage.setItem('supabase_key', anonKey);
      try {
        this.client = createClient(url, anonKey);
        this.config = {
          url,
          anonKey,
          isConnected: true,
          isUsingLocalFallback: false
        };
      } catch (e) {
        console.error(e);
        this.config = {
          url,
          anonKey,
          isConnected: false,
          isUsingLocalFallback: true
        };
      }
    } else {
      localStorage.removeItem('supabase_url');
      localStorage.removeItem('supabase_key');
      this.client = null;
      this.config = {
        url: '',
        anonKey: '',
        isConnected: false,
        isUsingLocalFallback: true
      };
    }
    return this.config;
  }

  // --- CLIENTES CRUD ---
  public async getClientes(): Promise<Cliente[]> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('clientes')
          .select('*')
          .order('nome', { ascending: true });
        
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Erro ao ler clientes do Supabase, usando local:', err);
      }
    }
    // Fallback
    const local = localStorage.getItem('petshop_clientes');
    return local ? JSON.parse(local) : [];
  }

  public async insertCliente(cliente: Omit<Cliente, 'id'> & { id?: string }): Promise<Cliente> {
    const newCliente: Cliente = {
      ...cliente,
      id: cliente.id || crypto.randomUUID(),
      created_at: new Date().toISOString()
    };

    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('clientes')
          .insert(newCliente)
          .select();
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao inserir cliente no Supabase, gravando local:', err);
      }
    }

    // Local Storage
    const list = await this.getClientes();
    list.push(newCliente);
    localStorage.setItem('petshop_clientes', JSON.stringify(list));
    return newCliente;
  }

  public async updateCliente(id: string, updates: Partial<Cliente>): Promise<Cliente> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('clientes')
          .update(updates)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao atualizar no Supabase:', err);
      }
    }

    const list = await this.getClientes();
    const idx = list.findIndex(c => c.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem('petshop_clientes', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Cliente para alteração não encontrado');
  }

  public async deleteCliente(id: string): Promise<void> {
    if (this.config.isConnected && this.client) {
      try {
        const { error } = await this.client
          .from('clientes')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
      } catch (err) {
        console.warn('Erro ao deletar no Supabase:', err);
      }
    }

    // Always delete locally as fallback
    let list = await this.getClientes();
    list = list.filter(c => c.id !== id);
    localStorage.setItem('petshop_clientes', JSON.stringify(list));

    // CASCADE delete pets & relations locally
    let pets = await this.getPets();
    const petsToDelete = pets.filter(p => p.cliente_id === id);
    for (const pet of petsToDelete) {
      await this.deletePet(pet.id);
    }
  }

  // --- PETS CRUD ---
  public async getPets(): Promise<Pet[]> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('pets')
          .select('*')
          .order('nome', { ascending: true });
        
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Erro ao ler pets do Supabase, usando local:', err);
      }
    }
    const local = localStorage.getItem('petshop_pets');
    return local ? JSON.parse(local) : [];
  }

  public async insertPet(pet: Omit<Pet, 'id'> & { id?: string }): Promise<Pet> {
    const newPet: Pet = {
      ...pet,
      id: pet.id || crypto.randomUUID(),
      created_at: new Date().toISOString()
    };

    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('pets')
          .insert(newPet)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao inserir pet no Supabase, gravando local:', err);
      }
    }

    const list = await this.getPets();
    list.push(newPet);
    localStorage.setItem('petshop_pets', JSON.stringify(list));
    return newPet;
  }

  public async updatePet(id: string, updates: Partial<Pet>): Promise<Pet> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('pets')
          .update(updates)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao atualizar pet no Supabase:', err);
      }
    }

    const list = await this.getPets();
    const idx = list.findIndex(p => p.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem('petshop_pets', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Pet não encontrado para alteração');
  }

  public async deletePet(id: string): Promise<void> {
    if (this.config.isConnected && this.client) {
      try {
        const { error } = await this.client
          .from('pets')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
      } catch (err) {
        console.warn('Erro ao deletar pet no Supabase:', err);
      }
    }

    let list = await this.getPets();
    list = list.filter(p => p.id !== id);
    localStorage.setItem('petshop_pets', JSON.stringify(list));

    // CASCADE delete vaccines/attendance locally
    let vacinas = await this.getVacinas();
    vacinas = vacinas.filter(v => v.pet_id !== id);
    localStorage.setItem('petshop_vacinas', JSON.stringify(vacinas));

    let atendimentos = await this.getAtendimentos();
    atendimentos = atendimentos.filter(a => a.pet_id !== id);
    localStorage.setItem('petshop_atendimentos', JSON.stringify(atendimentos));
  }

  // --- VACINAS CRUD ---
  public async getVacinas(): Promise<Vacina[]> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('vacinas')
          .select('*')
          .order('data_aplicacao', { ascending: false });
        
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Erro ao ler vacinas do Supabase:', err);
      }
    }
    const local = localStorage.getItem('petshop_vacinas');
    return local ? JSON.parse(local) : [];
  }

  public async insertVacina(vacina: Omit<Vacina, 'id'> & { id?: string }): Promise<Vacina> {
    const newVacina: Vacina = {
      ...vacina,
      id: vacina.id || crypto.randomUUID(),
      created_at: new Date().toISOString()
    };

    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('vacinas')
          .insert(newVacina)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao salvar no Supabase:', err);
      }
    }

    const list = await this.getVacinas();
    list.push(newVacina);
    localStorage.setItem('petshop_vacinas', JSON.stringify(list));
    return newVacina;
  }

  public async updateVacina(id: string, updates: Partial<Vacina>): Promise<Vacina> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('vacinas')
          .update(updates)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao atualizar vacina no Supabase:', err);
      }
    }

    const list = await this.getVacinas();
    const idx = list.findIndex(v => v.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem('petshop_vacinas', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Vacina não encontrada para alteração');
  }

  public async deleteVacina(id: string): Promise<void> {
    if (this.config.isConnected && this.client) {
      try {
        const { error } = await this.client
          .from('vacinas')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
      } catch (err) {
        console.warn('Erro ao deletar vacina no Supabase:', err);
      }
    }

    let list = await this.getVacinas();
    list = list.filter(v => v.id !== id);
    localStorage.setItem('petshop_vacinas', JSON.stringify(list));
  }

  // --- ATENDIMENTOS (BANHO E TOSA) CRUD ---
  public async getAtendimentos(): Promise<Atendimento[]> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('atendimentos')
          .select('*')
          .order('data_hora', { ascending: false });
        
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Erro ao ler atendimentos do Supabase:', err);
      }
    }
    const local = localStorage.getItem('petshop_atendimentos');
    return local ? JSON.parse(local) : [];
  }

  public async insertAtendimento(atendimento: Omit<Atendimento, 'id'> & { id?: string }): Promise<Atendimento> {
    const newAtendimento: Atendimento = {
      ...atendimento,
      id: atendimento.id || crypto.randomUUID(),
      created_at: new Date().toISOString()
    };

    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('atendimentos')
          .insert(newAtendimento)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao salvar no Supabase:', err);
      }
    }

    const list = await this.getAtendimentos();
    list.push(newAtendimento);
    localStorage.setItem('petshop_atendimentos', JSON.stringify(list));
    return newAtendimento;
  }

  public async updateAtendimento(id: string, updates: Partial<Atendimento>): Promise<Atendimento> {
    if (this.config.isConnected && this.client) {
      try {
        const { data, error } = await this.client
          .from('atendimentos')
          .update(updates)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        if (data && data[0]) return data[0];
      } catch (err) {
        console.warn('Erro ao atualizar atendimento no Supabase:', err);
      }
    }

    const list = await this.getAtendimentos();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem('petshop_atendimentos', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Atendimento não encontrado para alteração');
  }

  public async deleteAtendimento(id: string): Promise<void> {
    if (this.config.isConnected && this.client) {
      try {
        const { error } = await this.client
          .from('atendimentos')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
      } catch (err) {
        console.warn('Erro ao deletar atendimento no Supabase:', err);
      }
    }

    let list = await this.getAtendimentos();
    list = list.filter(a => a.id !== id);
    localStorage.setItem('petshop_atendimentos', JSON.stringify(list));
  }
}

export const db = new DatabaseService();

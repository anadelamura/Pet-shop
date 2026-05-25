export interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  endereco?: string;
  cpf?: string;
  created_at?: string;
}

export interface Pet {
  id: string;
  cliente_id: string;
  nome: string;
  especie: 'cachorro' | 'gato';
  raca: string;
  data_nascimento: string;
  peso?: number; // em kg
  sexo: 'macho' | 'femea';
  observacoes?: string;
  created_at?: string;
}

export interface Vacina {
  id: string;
  pet_id: string;
  nome_vacina: string;
  data_aplicacao: string;
  data_proxima?: string;
  lote?: string;
  veterinario?: string;
  observacoes?: string;
  created_at?: string;
}

export interface Atendimento {
  id: string;
  pet_id: string;
  data_hora: string;
  tipo: 'banho' | 'tosa' | 'banho_e_tosa' | 'outros';
  valor: number;
  status: 'agendado' | 'em_andamento' | 'concluido' | 'cancelado';
  observacoes?: string;
  created_at?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  isUsingLocalFallback: boolean;
}

// SQL Script structure to set up tables and Row Level Security (RLS) in Supabase.
export const SUPABASE_SQL_SETUP = `-- 1. CRIAR AS TABELAS

-- Tabela de Clientes
CREATE TABLE IF NOT EXISTS public.clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    nome TEXT NOT NULL,
    email TEXT NOT NULL,
    telefone TEXT NOT NULL,
    endereco TEXT,
    cpf TEXT
);

-- Tabela de Pets (Cachorros e Gatos)
CREATE TABLE IF NOT EXISTS public.pets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    especie TEXT NOT NULL CHECK (especie IN ('cachorro', 'gato')),
    raca TEXT NOT NULL,
    data_nascimento DATE NOT NULL,
    peso NUMERIC,
    sexo TEXT NOT NULL CHECK (sexo IN ('macho', 'femea')),
    observacoes TEXT
);

-- Tabela de Histórico de Vacinas
CREATE TABLE IF NOT EXISTS public.vacinas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    nome_vacina TEXT NOT NULL,
    data_aplicacao DATE NOT NULL,
    data_proxima DATE,
    lote TEXT,
    veterinario TEXT,
    observacoes TEXT
);

-- Tabela de Banho e Tosa (Atendimentos)
CREATE TABLE IF NOT EXISTS public.atendimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    data_hora TIMESTAMP WITH TIME ZONE NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('banho', 'tosa', 'banho_e_tosa', 'outros')),
    valor NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL CHECK (status IN ('agendado', 'em_andamento', 'concluido', 'cancelado')),
    observacoes TEXT
);

-- 2. ATIVAR ROW LEVEL SECURITY (RLS) - POLÍTICAS DE PRIVACIDADE COBRADAS
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vacinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atendimentos ENABLE ROW LEVEL SECURITY;

-- 3. CRIAR POLÍTICAS DE ACESSO (Permitindo operações anônimas com a anon key para simplificar a demonstração)
-- NOTA: Em produção, você pode restringir apenas para usuários autenticados (auth.uid()) utilizando as políticas correspondentes.

-- Políticas para Clientes
CREATE POLICY "Permitir todos os acessos de leitura anônima/autenticada" ON public.clientes 
    FOR ALL USING (true) WITH CHECK (true);

-- Políticas para Pets
CREATE POLICY "Permitir todos os acessos para Pets" ON public.pets 
    FOR ALL USING (true) WITH CHECK (true);

-- Políticas para Vacinas
CREATE POLICY "Permitir todos os acessos para Vacinas" ON public.vacinas 
    FOR ALL USING (true) WITH CHECK (true);

-- Políticas para Atendimentos (Banho e Tosa)
CREATE POLICY "Permitir todos os acessos para Atendimentos" ON public.atendimentos 
    FOR ALL USING (true) WITH CHECK (true);
`;

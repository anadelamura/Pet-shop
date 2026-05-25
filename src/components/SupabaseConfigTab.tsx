import React, { useState } from 'react';
import { db } from '../dbService';
import { SupabaseConfig, SUPABASE_SQL_SETUP } from '../types';
import { Database, ShieldCheck, Key, Copy, Check, Server, Eye, EyeOff, AlertTriangle } from 'lucide-react';

interface SupabaseConfigTabProps {
  onConfigChange: () => void;
}

export default function SupabaseConfigTab({ onConfigChange }: SupabaseConfigTabProps) {
  const [config, setConfig] = useState<SupabaseConfig>(db.getConfig());
  const [url, setUrl] = useState(config.url || '');
  const [anonKey, setAnonKey] = useState(config.anonKey || '');
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = db.saveConfig(url.trim(), anonKey.trim());
    setConfig(updated);
    setSavedSuccess(true);
    onConfigChange();
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDisconnect = () => {
    const updated = db.saveConfig('', '');
    setUrl('');
    setAnonKey('');
    setConfig(updated);
    onConfigChange();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Resumo da Conexão */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-xs flex items-start gap-4">
          <div className={`p-3 rounded-lg ${config.isConnected ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Status da Conexão</h3>
            <p className="text-xs text-slate-500 mt-1">
              {config.isConnected ? 'Conectado ao Supabase Cloud' : 'Operando no Modo Local (LocalStorage)'}
            </p>
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 mt-2 rounded-full text-[10px] font-medium leading-4 ${
              config.isConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${config.isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              {config.isConnected ? 'Cloud Sync Ativo' : 'Offline / Local'}
            </span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Políticas de Privacidade (RLS)</h3>
            <p className="text-xs text-slate-500 mt-1">
              Instruções de segurança ativas que protegem seus clientes, vacinas e agendamentos.
            </p>
            <span className="inline-flex mt-2 text-xs font-semibold text-indigo-600">
              Row Level Security Ativado
            </span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-lg">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Banco de Dados</h3>
            <p className="text-xs text-slate-500 mt-1">
              Suporta tabelas de <strong className="text-slate-700">clientes, pets, vacinas e atendimentos</strong> de forma integrada.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulário de Credenciais */}
        <div className="lg:col-span-1 bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Key className="w-4 h-4 text-slate-500" /> Credenciais Supabase
            </h3>
            <p className="text-xs text-slate-500 mt-1">Cadastre as chaves do seu projeto para ativar o sincronismo.</p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">SUPABASE URL</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xxxx.supabase.co"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-600">SUPABASE ANON KEY</label>
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="text-xs text-indigo-600 hover:underline flex items-center gap-1 focus:outline-hidden"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showKey ? 'Ocultar' : 'Revelar'}
                </button>
              </div>
              <input
                type={showKey ? 'text' : 'password'}
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50 font-mono text-[10px]"
                required
              />
            </div>

            {savedSuccess && (
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-md text-[11px] text-emerald-700 font-medium">
                Configurações gravadas com sucesso! Tentando conectar...
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer"
              >
                Conectar/Salvar
              </button>
              {config.isConnected && (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs py-2 px-3 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                >
                  Desconectar
                </button>
              )}
            </div>
          </form>

          <div className="bg-slate-50 p-3.5 border border-slate-100 rounded-lg space-y-2 mt-4 text-[11px] text-slate-600">
            <div className="flex items-start gap-1.5 text-amber-700 font-semibold mb-1">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Dica de Configuração:</span>
            </div>
            <p>Se preferir não colar as chaves manualmente na tela, você pode declarar estas variáveis em seu arquivo <strong className="text-slate-800">.env</strong> no projeto:</p>
            <pre className="p-1.5 bg-slate-800 text-slate-100 rounded-sm font-mono text-[9px] overflow-x-auto select-all">
              VITE_SUPABASE_URL=seu_url_aqui{"\n"}
              VITE_SUPABASE_ANON_KEY=sua_key_aqui
            </pre>
          </div>
        </div>

        {/* Políticas de Privacidade e Tabelas SQL */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Script para Inicialização e RLS
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Execute o script abaixo na aba <strong className="text-slate-700">"SQL Editor"</strong> no painel do seu Supabase para criar as tabelas e as políticas de privacidade exigidas.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-indigo-600 font-medium text-xs rounded-lg transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado!' : 'Copiar SQL'}
              </button>
            </div>

            <div className="relative">
              <pre className="p-4 bg-slate-900 text-slate-200 rounded-lg text-[10px] font-mono overflow-y-auto max-h-[340px] leading-relaxed select-all">
                {SUPABASE_SQL_SETUP}
              </pre>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 mt-4 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">O que este Script SQL faz?</p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600 text-[11px]">
              <li>Cria as tabelas <code className="bg-slate-50 px-1 border border-slate-100">clientes</code>, <code className="bg-slate-50 px-1 border border-slate-100">pets</code>, <code className="bg-slate-50 px-1 border border-slate-100">vacinas</code> e <code className="bg-slate-50 px-1 border border-slate-100">atendimentos</code> vinculadas através de UUIDs autorreferenciáveis.</li>
              <li>Habilita a segurança do Supabase (<strong className="text-slate-800">ENABLE ROW LEVEL SECURITY</strong>) em todas as tabelas para proteger dados privados de invasões.</li>
              <li>Garante políticas de privacidade que mantêm canais de acesso seguros e controlados pela API Key.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

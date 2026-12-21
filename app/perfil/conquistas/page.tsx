"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";

type ConquistaDef = {
  codigo: string;
  titulo: string;
  descricao: string;
  icone: string;
};

// Lista completa das 20 conquistas do app.
// Ajuste os códigos/regras conforme a lógica já usada em /perfil.
const TODAS_CONQUISTAS: ConquistaDef[] = [
  { codigo: "primeiro_passo", titulo: "Primeiro Passo", descricao: "Assista sua primeira aula", icone: "🥉" },
  { codigo: "5_aulas", titulo: "Pé no Forró", descricao: "Complete 5 aulas", icone: "👣" },
  { codigo: "10_aulas", titulo: "Chama no Pé", descricao: "Complete 10 aulas", icone: "🔥" },
  { codigo: "15_aulas", titulo: "Mestre do Forró", descricao: "Complete 15 aulas", icone: "🏆" },
  { codigo: "20_aulas", titulo: "Lenda da Pista", descricao: "Complete 20 aulas", icone: "👑" },
  { codigo: "iniciante_completo", titulo: "Base Sólida", descricao: "Finalize todas as aulas de nível Iniciante", icone: "🎯" },
  { codigo: "intermediario_completo", titulo: "Rodando Bem", descricao: "Finalize todas as aulas de nível Intermediário", icone: "💃" },
  { codigo: "avancado_completo", titulo: "No Talento", descricao: "Finalize todas as aulas de nível Avançado", icone: "🕺" },
  { codigo: "alongamento_1", titulo: "Corpo Preparado", descricao: "Assista sua primeira aula de alongamento", icone: "🧘" },
  { codigo: "alongamento_5", titulo: "Flexibilidade Total", descricao: "Complete 5 aulas de alongamento", icone: "🤸" },
  { codigo: "streak_3", titulo: "Comecei Forte", descricao: "3 dias seguidos praticando", icone: "✨" },
  { codigo: "streak_7", titulo: "Semana Cheia", descricao: "7 dias seguidos praticando", icone: "⭐" },
  { codigo: "streak_15", titulo: "Disciplina de Ferro", descricao: "15 dias seguidos praticando", icone: "🥈" },
  { codigo: "streak_30", titulo: "Sequência de Ouro", descricao: "30 dias seguidos praticando", icone: "🥇" },
  { codigo: "streak_60", titulo: "Imparável", descricao: "60 dias seguidos praticando", icone: "💎" },
  { codigo: "vip_assinante", titulo: "Vixe, Que Luxo!", descricao: "Torne-se assinante VIP", icone: "💛" },
  { codigo: "foto_perfil", titulo: "Mostrando a Cara", descricao: "Adicione uma foto de perfil", icone: "📸" },
  { codigo: "madrugador", titulo: "Madrugador do Forró", descricao: "Assista uma aula antes das 7h", icone: "🌅" },
  { codigo: "noturno", titulo: "Coruja do Forró", descricao: "Assista uma aula depois das 22h", icone: "🌙" },
  { codigo: "aniversario_app", titulo: "Vixe Maria de Carteirinha", descricao: "Complete 1 ano de conta no app", icone: "🎂" },
];

export default function ConquistasPage() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const [desbloqueadas, setDesbloqueadas] = useState<Map<string, string>>(new Map());
  const [buscando, setBuscando] = useState(true);

  useEffect(() => {
    if (!carregando && !usuario) router.push("/login");
  }, [carregando, usuario, router]);

  useEffect(() => {
    async function buscar() {
      if (!usuario) return;
      const { data, error } = await supabase
        .from("conquistas")
        .select("codigo, created_at")
        .eq("user_id", usuario.id);

      if (error) {
        console.error("Erro ao buscar conquistas:", error.message);
        setBuscando(false);
        return;
      }

      const mapa = new Map<string, string>();
      (data || []).forEach((c) => mapa.set(c.codigo, c.created_at));
      setDesbloqueadas(mapa);
      setBuscando(false);
    }
    buscar();
  }, [usuario]);

  if (carregando || !usuario) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Carregando...
      </div>
    );
  }

  const totalDesbloqueadas = desbloqueadas.size;
  const percentual = Math.round((totalDesbloqueadas / TODAS_CONQUISTAS.length) * 100);

  function formatarData(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
  }

  function mensagemMotivacional() {
    if (percentual === 100) return "Você é uma LENDA do forró! Todas as conquistas desbloqueadas! 👑";
    if (percentual >= 75) return "Reta final! Você está quase completando todas as conquistas! 🔥";
    if (percentual >= 50) return "Mais da metade do caminho! Continue firme! 💪";
    if (percentual >= 25) return "Você está pegando ritmo! Siga praticando! 🎶";
    return "Toda jornada começa com o primeiro passo. Vamos nessa! 💃";
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white p-6 pb-24 max-w-md mx-auto">
      <Link
        href="/perfil"
        className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-[#F6B40E] mb-6 transition-colors"
      >
        ← Voltar ao perfil
      </Link>

      {/* Header motivador */}
      <div className="bg-gradient-to-br from-[#F6B40E]/20 to-[#C8102E]/10 border border-[#F6B40E]/30 rounded-3xl p-6 mb-8 text-center shadow-xl shadow-black/30">
        <p className="text-5xl mb-2">🏆</p>
        <h1 className="text-xl font-extrabold mb-1">Minhas Conquistas</h1>
        <p className="text-sm text-gray-300 mb-4">{mensagemMotivacional()}</p>

        <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden mb-2">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-[#F6B40E] to-[#C8102E] transition-all duration-700"
            style={{ width: `${percentual}%` }}
          />
        </div>
        <p className="text-xs text-gray-400">
          <span className="text-[#F6B40E] font-bold">{totalDesbloqueadas}</span> de{" "}
          {TODAS_CONQUISTAS.length} conquistas ({percentual}%)
        </p>
      </div>

      {buscando && <p className="text-sm text-gray-400 text-center">Carregando conquistas...</p>}

      {/* Lista de conquistas */}
      {!buscando && (
        <div className="space-y-3">
          {TODAS_CONQUISTAS.map((c) => {
            const unlocked = desbloqueadas.has(c.codigo);
            const dataConquista = desbloqueadas.get(c.codigo);

            return (
              <div
                key={c.codigo}
                className={`flex items-center gap-4 rounded-2xl p-4 border transition-all ${
                  unlocked
                    ? "bg-zinc-900 border-[#F6B40E]/40 shadow-md shadow-[#F6B40E]/10"
                    : "bg-zinc-900/40 border-zinc-800"
                }`}
              >
                <div
                  className={`text-3xl w-12 h-12 flex items-center justify-center rounded-full shrink-0 ${
                    unlocked ? "bg-[#F6B40E]/15" : "bg-zinc-800 grayscale opacity-50"
                  }`}
                >
                  {c.icone}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold ${unlocked ? "text-white" : "text-gray-400"}`}>
                    {c.titulo}
                  </p>
                  <p className="text-xs text-gray-400 leading-snug">{c.descricao}</p>
                  {unlocked && dataConquista && (
                    <p className="text-[10px] text-[#F6B40E] mt-1">
                      Desbloqueada em {formatarData(dataConquista)}
                    </p>
                  )}
                </div>
                {unlocked ? (
                  <span className="text-xl shrink-0">⭐</span>
                ) : (
                  <span className="text-xl shrink-0 opacity-40">🔒</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Menu inferior fixo */}
      <nav
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black border-t flex justify-around py-3 z-10"
        style={{ borderColor: "#C8102E" }}
      >
        <Link href="/" className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-gray-400">
          <span className="text-lg">🏠</span>
          Início
        </Link>
        <Link href="/aulas" className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-gray-400">
          <span className="text-lg">🎓</span>
          Aulas
        </Link>
        <Link href="/perfil" className="flex flex-col items-center gap-0.5 text-[11px] font-bold text-white">
          <span className="text-lg">👤</span>
          Perfil
        </Link>
      </nav>
    </div>
  );
}

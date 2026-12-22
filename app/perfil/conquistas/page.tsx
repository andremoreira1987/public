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
  regra: (totalCompletas: number, streak: number) => boolean;
};

// MESMA lista/regras usadas em /perfil — fonte única de verdade.
// Se mudar aqui, mude também no artefato "perfil-gradiente-conquistas-reais".
const TODAS_CONQUISTAS: ConquistaDef[] = [
  { codigo: "primeiro_passo", titulo: "Primeiro passo", descricao: "Complete 1 aula", icone: "🥉", regra: (t) => t >= 1 },
  { codigo: "aquecendo_3", titulo: "Aquecendo", descricao: "Complete 3 aulas", icone: "🔥", regra: (t) => t >= 3 },
  { codigo: "pe_na_dança_5", titulo: "Pé na dança", descricao: "Complete 5 aulas", icone: "💃", regra: (t) => t >= 5 },
  { codigo: "chama_no_pe_10", titulo: "Chama no pé", descricao: "Complete 10 aulas", icone: "🕺", regra: (t) => t >= 10 },
  { codigo: "ritmista_12", titulo: "Ritmista", descricao: "Complete 12 aulas", icone: "🎶", regra: (t) => t >= 12 },
  { codigo: "mestre_forro_15", titulo: "Mestre do Forró", descricao: "Complete 15 aulas", icone: "🏆", regra: (t) => t >= 15 },
  { codigo: "dedicado_20", titulo: "Dedicado", descricao: "Complete 20 aulas", icone: "📘", regra: (t) => t >= 20 },
  { codigo: "evoluindo_25", titulo: "Evoluindo", descricao: "Complete 25 aulas", icone: "📈", regra: (t) => t >= 25 },
  { codigo: "parceiro_30aulas", titulo: "Parceiro de pista", descricao: "Complete 30 aulas", icone: "🤝", regra: (t) => t >= 30 },
  { codigo: "virtuose_40", titulo: "Virtuose", descricao: "Complete 40 aulas", icone: "🎓", regra: (t) => t >= 40 },
  { codigo: "lenda_50", titulo: "Lenda do Forró", descricao: "Complete 50 aulas", icone: "👑", regra: (t) => t >= 50 },
  { codigo: "comecando_bem", titulo: "Começando bem", descricao: "Pratique por 3 dias seguidos", icone: "✨", regra: (_t, s) => s >= 3 },
  { codigo: "constante_7", titulo: "Constante", descricao: "Pratique por 7 dias seguidos", icone: "📅", regra: (_t, s) => s >= 7 },
  { codigo: "disciplinado_14", titulo: "Disciplinado", descricao: "Pratique por 14 dias seguidos", icone: "💪", regra: (_t, s) => s >= 14 },
  { codigo: "sequencia_ouro_30", titulo: "Sequência de ouro", descricao: "Pratique por mais de 30 dias seguidos", icone: "⭐", regra: (_t, s) => s > 30 },
  { codigo: "imparavel_60", titulo: "Imparável", descricao: "Pratique por 60 dias seguidos", icone: "🚀", regra: (_t, s) => s >= 60 },
  { codigo: "inabalavel_100", titulo: "Inabalável", descricao: "Pratique por 100 dias seguidos", icone: "🛡️", regra: (_t, s) => s >= 100 },
  { codigo: "combo_duplo", titulo: "Combo duplo", descricao: "5 aulas completas + 7 dias seguidos", icone: "🎯", regra: (t, s) => t >= 5 && s >= 7 },
  { codigo: "combo_master", titulo: "Combo master", descricao: "15 aulas completas + 14 dias seguidos", icone: "🥇", regra: (t, s) => t >= 15 && s >= 14 },
  { codigo: "lenda_viva", titulo: "Lenda viva", descricao: "30 aulas completas + 30 dias seguidos", icone: "🏅", regra: (t, s) => t >= 30 && s > 30 },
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
    async function sincronizarEBuscar() {
      if (!usuario) return;

      // 1. Busca progresso real do usuário (igual ao Perfil)
      const { data: progressoData, error: erroProgresso } = await supabase
        .from("progresso")
        .select("percentual")
        .eq("usuario_id", usuario.id);

      if (erroProgresso) {
        console.error("Erro ao buscar progresso:", erroProgresso.message);
      }

      const totalCompletas = (progressoData || []).filter((p) => p.percentual === 100).length;
      const streak = usuario?.streak ?? 0;

      // 2. Busca conquistas já gravadas
      const { data: conquistasData, error: erroConquistas } = await supabase
        .from("conquistas")
        .select("codigo, desbloqueada_em")
        .eq("user_id", usuario.id);

      if (erroConquistas) {
        console.error("Erro ao buscar conquistas:", erroConquistas.message);
        setBuscando(false);
        return;
      }

      const mapa = new Map<string, string>();
      (conquistasData || []).forEach((c) => mapa.set(c.codigo, c.desbloqueada_em));

      // 3. Calcula quais deveriam estar desbloqueadas mas ainda não foram gravadas
      const novasParaGravar = TODAS_CONQUISTAS.filter(
        (c) => c.regra(totalCompletas, streak) && !mapa.has(c.codigo)
      );

      if (novasParaGravar.length > 0) {
        const agora = new Date().toISOString();
        const { error: erroUpsert } = await supabase.from("conquistas").upsert(
          novasParaGravar.map((c) => ({
            user_id: usuario.id,
            codigo: c.codigo,
            desbloqueada_em: agora,
          })),
          { onConflict: "user_id,codigo" }
        );

        if (erroUpsert) {
          console.error("Erro ao gravar conquista:", erroUpsert.message);
        } else {
          novasParaGravar.forEach((c) => mapa.set(c.codigo, agora));
        }
      }

      setDesbloqueadas(mapa);
      setBuscando(false);
    }

    sincronizarEBuscar();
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

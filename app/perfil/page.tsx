"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";

const mock = {
  ritmos: ["Forró"],
};

type AulaProgresso = {
  id: number;
  titulo: string;
  progresso: number;
};

type Conquista = {
  codigo: string;
  titulo: string;
  descricao: string;
  icone: string;
};

// 20 conquistas. Regras calculadas em tempo real a partir de
// totalCompletas (aulas com 100%) e streak (dias seguidos).
const TODAS_CONQUISTAS: (Conquista & { regra: (totalCompletas: number, streak: number) => boolean })[] = [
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

export default function Perfil() {
  const { usuario, carregando, recarregarUsuario } = useAuth();
  const router = useRouter();
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [aulas, setAulas] = useState<AulaProgresso[]>([]);
  const [carregandoAulas, setCarregandoAulas] = useState(true);
  const [conquistasDesbloqueadas, setConquistasDesbloqueadas] = useState<Set<string>>(new Set());
  const [carregandoConquistas, setCarregandoConquistas] = useState(true);
  // Fila de conquistas recém-desbloqueadas, pra mostrar o toast uma de cada vez
  const [filaNotificacao, setFilaNotificacao] = useState<Conquista[]>([]);

  useEffect(() => {
    if (usuario?.foto_perfil) setFotoPreview(usuario.foto_perfil);
  }, [usuario]);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.push("/login");
    }
  }, [carregando, usuario, router]);

  useEffect(() => {
    async function buscarMinhasAulas() {
      if (!usuario) return;

      const { data: progressoData, error: erroProgresso } = await supabase
        .from("progresso")
        .select("aula_id, percentual")
        .eq("usuario_id", usuario.id);

      if (erroProgresso) {
        console.error("Erro ao buscar progresso:", erroProgresso.message);
        setCarregandoAulas(false);
        return;
      }

      if (!progressoData || progressoData.length === 0) {
        setAulas([]);
        setCarregandoAulas(false);
        return;
      }

      const idsAulas = progressoData
        .map((p) => p.aula_id)
        .filter((id): id is number => id !== null);

      if (idsAulas.length === 0) {
        setAulas([]);
        setCarregandoAulas(false);
        return;
      }

      const { data: aulasData, error: erroAulas } = await supabase
        .from("aulas")
        .select("id, titulo")
        .in("id", idsAulas);

      if (erroAulas) {
        console.error("Erro ao buscar aulas:", erroAulas.message);
        setCarregandoAulas(false);
        return;
      }

      const aulasComProgresso = (aulasData || []).map((aula) => {
        const prog = progressoData.find((p) => p.aula_id === aula.id);
        return {
          id: aula.id,
          titulo: aula.titulo,
          progresso: prog?.percentual ?? 0,
        };
      });

      setAulas(aulasComProgresso);
      setCarregandoAulas(false);
    }

    buscarMinhasAulas();
  }, [usuario]);

  // Busca quais conquistas já estão persistidas no Supabase para este usuário
  useEffect(() => {
    async function buscarConquistas() {
      if (!usuario) return;

      const { data, error } = await supabase
        .from("conquistas")
        .select("codigo")
        .eq("user_id", usuario.id);

      if (error) {
        console.error("Erro ao buscar conquistas:", error.message);
        setCarregandoConquistas(false);
        return;
      }

      setConquistasDesbloqueadas(new Set((data || []).map((c) => c.codigo)));
      setCarregandoConquistas(false);
    }

    buscarConquistas();
  }, [usuario]);

  // Sempre que o progresso mudar, verifica se alguma conquista nova foi
  // desbloqueada e grava no Supabase (upsert evita duplicidade).
  useEffect(() => {
    async function sincronizarConquistas() {
      // Só roda depois que já sabemos o estado real salvo no banco,
      // pra não mostrar notificação falsa no primeiro carregamento.
      if (!usuario || carregandoAulas || carregandoConquistas) return;

      const totalCompletas = aulas.filter((a) => a.progresso === 100).length;
      const streak = usuario?.streak ?? 0;

      const novasParaGravar = TODAS_CONQUISTAS.filter(
        (c) => c.regra(totalCompletas, streak) && !conquistasDesbloqueadas.has(c.codigo)
      );

      if (novasParaGravar.length === 0) return;

      const { error } = await supabase.from("conquistas").upsert(
        novasParaGravar.map((c) => ({
          user_id: usuario.id,
          codigo: c.codigo,
        })),
        { onConflict: "user_id,codigo" }
      );

      if (error) {
        console.error("Erro ao gravar conquista:", error.message);
        return;
      }

      setConquistasDesbloqueadas((prev) => {
        const atualizado = new Set(prev);
        novasParaGravar.forEach((c) => atualizado.add(c.codigo));
        return atualizado;
      });

      // Enfileira as notificações de desbloqueio (mostradas uma por vez)
      setFilaNotificacao((prev) => [...prev, ...novasParaGravar]);
    }

    sincronizarConquistas();
  }, [usuario, aulas, carregandoAulas, carregandoConquistas, conquistasDesbloqueadas]);

  // Some sozinha após alguns segundos e passa pra próxima da fila
  useEffect(() => {
    if (filaNotificacao.length === 0) return;
    const timer = setTimeout(() => {
      setFilaNotificacao((prev) => prev.slice(1));
    }, 4500);
    return () => clearTimeout(timer);
  }, [filaNotificacao]);

  async function handleSair() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  async function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !usuario) return;

    setEnviando(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setFotoPreview(base64);

      await supabase
        .from("usuarios")
        .update({ foto_perfil: base64 })
        .eq("id", usuario.id);

      await recarregarUsuario();
      setEnviando(false);
    };
    reader.readAsDataURL(file);
  }

  if (carregando || !usuario) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Carregando perfil...
      </div>
    );
  }

  const nome = usuario?.nome || "Visitante";
  const email = usuario?.email || "—";
  const plano = usuario?.plano === "vip" ? "vip" : "free";
  const tiposPlano: Record<string, string> = {
    mensal: "Mensal",
    semestral: "Semestral",
    anual: "Anual",
  };
  const tipoPlanoLabel =
    plano === "vip"
      ? tiposPlano[(usuario as any)?.tipo_plano] || "Mensal"
      : null;
  const streak = usuario?.streak ?? 0;
  const fotoAtual = fotoPreview || null;

  const totalCompletas = aulas.filter((a) => a.progresso === 100).length;
  const emAndamento = aulas.filter((a) => a.progresso > 0 && a.progresso < 100);
  const ultimasEmAndamento = [...emAndamento]
    .sort((a, b) => b.id - a.id)
    .slice(0, 3);

  const totalConquistas = TODAS_CONQUISTAS.length;
  const totalDesbloqueadas = conquistasDesbloqueadas.size;
  const notificacaoAtual = filaNotificacao[0] || null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white p-6 pb-28 max-w-md mx-auto">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-[#F6B40E] mb-8 transition-colors"
      >
        ← Voltar ao início
      </Link>

      {/* Card principal do perfil */}
      <div className="relative bg-gradient-to-br from-[#C8102E]/20 to-[#F6B40E]/10 border border-[#F6B40E]/30 rounded-3xl p-8 flex flex-col items-center text-center mb-10 shadow-xl shadow-black/40">
        <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-[#F6B40E] shadow-[0_0_25px_rgba(246,180,14,0.35)] mb-5 flex items-center justify-center bg-zinc-900">
          {fotoAtual ? (
            <Image
              src={fotoAtual}
              alt="Foto de perfil"
              fill
              className="object-cover"
              onError={() => setFotoPreview(null)}
            />
          ) : (
            <span className="text-xs text-gray-400 text-center px-4 leading-tight">
              Foto de perfil
            </span>
          )}
        </div>

        <label className="text-sm text-[#F6B40E] cursor-pointer font-semibold hover:underline">
          {enviando ? "Salvando..." : "Alterar foto"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFotoChange}
            disabled={enviando || !usuario}
            className="hidden"
          />
        </label>

        <h1 className="text-xl font-bold mt-4">{nome}</h1>
        <p className="text-gray-400 text-sm mt-1">{email}</p>

        <div className="flex gap-2 mt-4">
          {plano === "vip" ? (
            <span className="bg-gradient-to-r from-[#F6B40E] to-[#FBD15B] text-black text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
              ⭐ Plano VIP
            </span>
          ) : (
            <span className="bg-zinc-700 text-xs font-semibold px-3 py-1.5 rounded-full">
              Plano Gratuito
            </span>
          )}
          {tipoPlanoLabel && (
            <span className="bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full">
              {tipoPlanoLabel}
            </span>
          )}
        </div>

        {plano === "free" && (
          <Link
            href="/planos"
            className="mt-5 text-base font-extrabold text-green-400 hover:text-green-300 hover:underline flex items-center gap-2 bg-green-500/10 border border-green-500/40 px-4 py-2 rounded-full transition-colors"
          >
            ⭐ Ver plano VIP
          </Link>
        )}
      </div>

      {/* Sequência de prática */}
      <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-10 shadow-lg shadow-black/20">
        <div className="flex items-center gap-4">
          <span className="text-4xl">🔥</span>
          <div>
            <p className="text-sm text-gray-400">Sequência de prática</p>
            <p className="text-xl font-bold text-[#F6B40E]">{streak} dias</p>
          </div>
        </div>
        <p className="text-xs text-gray-500">Continue firme!</p>
      </div>

      {/* Ritmos praticados */}
      <div className="mb-10">
        <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">
          Ritmos praticados
        </h2>
        <div className="flex flex-wrap gap-2">
          {mock.ritmos.map((ritmo, i) => (
            <span
              key={i}
              className="bg-zinc-800 border border-zinc-700 text-sm px-4 py-1.5 rounded-full"
            >
              {ritmo}
            </span>
          ))}
        </div>
      </div>

      {/* Botão Minhas Conquistas - agora navega direto para a página dedicada */}
      <Link
        href="/perfil/conquistas"
        className="w-full mb-10 flex items-center justify-between bg-gradient-to-r from-[#F6B40E]/15 to-[#C8102E]/15 border border-[#F6B40E]/30 rounded-2xl p-5 shadow-lg shadow-black/20 active:scale-[0.98] transition"
      >
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏆</span>
          <div className="text-left">
            <p className="font-bold text-white">Minhas conquistas</p>
            <p className="text-xs text-gray-400">
              {totalDesbloqueadas} de {totalConquistas} desbloqueadas
            </p>
          </div>
        </div>
        <span className="text-[#F6B40E] text-lg">→</span>
      </Link>

      {/* Progresso geral */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">
          Progresso
        </h2>

        {carregandoAulas && (
          <p className="text-sm text-gray-400">Carregando aulas...</p>
        )}

        {!carregandoAulas && aulas.length === 0 && (
          <p className="text-sm text-gray-400">
            Você ainda não começou nenhuma aula. Que tal assistir a primeira hoje?
          </p>
        )}

        {!carregandoAulas && aulas.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-md shadow-black/20 flex items-center justify-between">
            <div>
              <p className="text-2xl font-extrabold text-[#F6B40E]">{totalCompletas}</p>
              <p className="text-xs text-gray-400">Aulas concluídas</p>
            </div>
            <div className="h-10 w-px bg-zinc-800" />
            <div>
              <p className="text-2xl font-extrabold text-white">{emAndamento.length}</p>
              <p className="text-xs text-gray-400">Em andamento</p>
            </div>
            <div className="h-10 w-px bg-zinc-800" />
            <div>
              <p className="text-2xl font-extrabold text-white">{aulas.length}</p>
              <p className="text-xs text-gray-400">Total iniciadas</p>
            </div>
          </div>
        )}
      </div>

      {/* Continuar de onde parou */}
      {ultimasEmAndamento.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">
            Continuar de onde parou
          </h2>
          <div className="space-y-4">
            {ultimasEmAndamento.map((aula) => (
              <div
                key={aula.id}
                className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-md shadow-black/20"
              >
                <div className="flex justify-between mb-3">
                  <p className="text-sm font-semibold">{aula.titulo}</p>
                  <p className="text-sm text-[#F6B40E] font-bold">{aula.progresso}%</p>
                </div>
                <div className="w-full bg-zinc-800 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-[#F6B40E] to-[#C8102E]"
                    style={{ width: `${aula.progresso}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!carregandoAulas && aulas.length > 0 && (
        <Link
          href="/aulas"
          className="w-full block text-center mb-8 py-3 rounded-xl border border-[#F6B40E]/40 text-[#F6B40E] font-bold hover:bg-[#F6B40E]/10 transition-colors"
        >
          Ver todo o progresso
        </Link>
      )}

      <div>
        <button
          onClick={handleSair}
          className="w-full mt-8 py-3 rounded-xl border border-red-600 text-red-500 font-bold hover:bg-red-600/10 transition-colors"
        >
          🚪 Sair da conta
        </button>
      </div>

      {/* Toast de conquista desbloqueada */}
      {notificacaoAtual && (
        <div className="fixed bottom-24 left-0 right-0 max-w-md mx-auto px-4 z-50 animate-[fadeIn_0.3s_ease-out]">
          <button
            onClick={() => setFilaNotificacao((prev) => prev.slice(1))}
            className="w-full flex items-center gap-3 bg-gradient-to-r from-[#F6B40E] to-[#FBD15B] text-black rounded-2xl p-4 shadow-2xl shadow-black/50 border-2 border-black/10 active:scale-[0.98] transition"
          >
            <span className="text-3xl shrink-0">🌟</span>
            <div className="text-left flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide">Conquista desbloqueada!</p>
              <p className="text-sm font-extrabold truncate">
                {notificacaoAtual.icone} {notificacaoAtual.titulo}
              </p>
            </div>
            <span className="text-2xl shrink-0">🏆</span>
          </button>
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

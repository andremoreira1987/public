"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";
import { registrarTempoAssistido } from "@/lib/registrarTempoAssistido";

type Alongamento = {
  id: number;
  titulo: string;
  duracao: string;
  video_url: string;
  novo: boolean;
};

// Lista de vídeos de alongamento. Quando gravar mais, só adicione aqui.
// IMPORTANTE: o "id" precisa existir na tabela "aulas" (ver SQL de insert)
// para o progresso poder ser salvo e contabilizado no perfil.
const ALONGAMENTOS: Alongamento[] = [
  {
    id: 101,
    titulo: "Sequência de passos",
    duracao: "1 min",
    video_url: "COLOQUE_O_LINK_AQUI",
    novo: false,
  },
  {
    id: 102,
    titulo: "Aula teste",
    duracao: "1 min",
    video_url: "COLOQUE_O_LINK_AQUI",
    novo: true,
  },
];

function extrairIdYoutube(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function ehVideoDirecto(url: string | null): boolean {
  if (!url) return false;
  return !extrairIdYoutube(url) && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export default function Alongamento() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const [fotoErro, setFotoErro] = useState(false);
  const foto = !fotoErro && usuario?.foto_perfil ? usuario.foto_perfil : "/perfil-padrao.png";

  const [videoAberto, setVideoAberto] = useState<Alongamento | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const intervaloRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Progresso real, vindo da tabela "progresso" (aula_id -> percentual)
  const [progressoMap, setProgressoMap] = useState<Record<number, number>>({});
  const [carregandoProgresso, setCarregandoProgresso] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.push("/login");
    }
  }, [carregando, usuario, router]);

  // Salva o tempo assistido a cada 10s enquanto o vídeo <video> estiver aberto
  useEffect(() => {
    const usuarioId = usuario?.id;
    const aulaId = videoAberto?.id;

    if (!aulaId || !usuarioId) return;

    intervaloRef.current = setInterval(() => {
      const tempoAtual = videoRef.current?.currentTime;
      if (tempoAtual && tempoAtual > 0) {
        registrarTempoAssistido(String(usuarioId), String(aulaId), Math.round(tempoAtual));
      }
    }, 10000);

    return () => {
      if (intervaloRef.current) clearInterval(intervaloRef.current);
      const tempoFinal = videoRef.current?.currentTime;
      if (tempoFinal && tempoFinal > 0) {
        registrarTempoAssistido(String(usuarioId), String(aulaId), Math.round(tempoFinal));
      }
    };
  }, [videoAberto, usuario]);

  useEffect(() => {
    async function buscarProgresso() {
      if (!usuario?.id) return;

      const ids = ALONGAMENTOS.map((a) => a.id);
      const { data, error } = await supabase
        .from("progresso")
        .select("aula_id, percentual")
        .eq("usuario_id", usuario.id)
        .in("aula_id", ids);

      if (error) {
        console.error("Erro ao buscar progresso dos alongamentos:", error.message);
      } else {
        const mapa: Record<number, number> = {};
        (data ?? []).forEach((p) => {
          if (p.aula_id !== null) mapa[p.aula_id] = p.percentual ?? 0;
        });
        setProgressoMap(mapa);
      }
      setCarregandoProgresso(false);
    }

    buscarProgresso();
  }, [usuario]);

  // Grava (ou atualiza) o progresso de uma aula de alongamento como concluída
  async function marcarConcluido(aulaId: number) {
    if (!usuario?.id) return;
    setSalvando(true);

    const { error } = await supabase
      .from("progresso")
      .upsert(
        {
          usuario_id: usuario.id,
          aula_id: aulaId,
          percentual: 100,
        },
        { onConflict: "usuario_id,aula_id" }
      );

    if (error) {
      console.error("Erro ao salvar progresso:", error.message);
    } else {
      setProgressoMap((atual) => ({ ...atual, [aulaId]: 100 }));
    }
    setSalvando(false);
  }

  if (carregando || !usuario || carregandoProgresso) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black">
        <p className="text-white">Carregando...</p>
      </main>
    );
  }

  return (
    <main
      className="pb-24 min-h-screen max-w-md mx-auto relative"
      style={{ background: "linear-gradient(180deg, #F6B40E 0%, #FBD15B 100%)" }}
    >
      {/* Topo fixo */}
      <header
        className="bg-black h-16 px-3 fixed top-0 left-0 right-0 max-w-md mx-auto z-10 border-b-4 flex items-center justify-between gap-2"
        style={{ borderColor: "#C8102E" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/aulas" className="text-white text-xl shrink-0">←</Link>
          <h1 className="text-base font-extrabold text-white tracking-wide truncate">
            ALONGAMENTOS
          </h1>
        </div>
        <Link
          href="/perfil"
          className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#F6B40E] shrink-0"
        >
          <Image
            src={foto}
            alt="Perfil"
            fill
            className="object-cover"
            onError={() => setFotoErro(true)}
          />
        </Link>
      </header>

      <div className="pt-20 p-4">
        <h3 className="text-sm font-bold text-black mb-3">🧘 Aulas disponíveis</h3>

        <div className="space-y-4">
          {ALONGAMENTOS.map((item) => {
            const progresso = progressoMap[item.id] ?? 0;
            const concluido = progresso === 100;

            return (
              <button
                key={item.id}
                onClick={() => setVideoAberto(item)}
                className="w-full text-left rounded-2xl shadow-xl overflow-hidden active:scale-[0.97] transition relative block"
              >
                {/* Badge de status */}
                <span
                  className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
                  style={{ backgroundColor: concluido ? "#2E7D32" : "#C8102E" }}
                >
                  {concluido ? "CONCLUÍDO" : item.novo ? "NOVO" : "EM ANDAMENTO"}
                </span>

                {/* Thumbnail */}
                <div
                  className="h-28 flex items-center justify-center relative"
                  style={{ background: "linear-gradient(135deg, #C8102E 0%, #4A0E0E 60%, #1A1A1A 100%)" }}
                >
                  <div className="bg-white/20 rounded-full p-4 backdrop-blur-sm">
                    <span className="text-white text-3xl">▶️</span>
                  </div>
                </div>

                <div className="bg-black p-4">
                  <p className="font-bold text-white mb-1">{item.titulo}</p>
                  <p className="text-sm text-gray-400 mb-2">{item.duracao}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{ width: `${progresso}%`, background: "#F6B40E" }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#F6B40E] w-10 text-right">
                      {progresso}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-black/60 mt-6">
          Mais aulas em breve 🌱
        </p>
      </div>

      {/* Modal do player */}
      {videoAberto && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setVideoAberto(null)}
        >
          <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <p className="text-white font-bold truncate pr-2">{videoAberto.titulo}</p>
              <button
                onClick={() => setVideoAberto(null)}
                className="text-white text-2xl leading-none shrink-0"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden bg-black mb-3">
              {ehVideoDirecto(videoAberto.video_url) ? (
                <video
                  ref={videoRef}
                  className="w-full h-full"
                  src={videoAberto.video_url}
                  controls
                  autoPlay
                  onEnded={() => marcarConcluido(videoAberto.id)}
                />
              ) : (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${extrairIdYoutube(videoAberto.video_url)}?autoplay=1`}
                  title={videoAberto.titulo}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>

            {/* YouTube não dispara evento de "terminou" pro nosso código,
                então oferecemos um botão manual pra marcar como concluído */}
            {(progressoMap[videoAberto.id] ?? 0) < 100 && (
              <button
                onClick={() => marcarConcluido(videoAberto.id)}
                disabled={salvando}
                className="w-full py-2.5 rounded-lg font-bold text-black disabled:opacity-60"
                style={{ background: "#F6B40E" }}
              >
                {salvando ? "Salvando..." : "✓ Marcar como concluído"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Menu inferior fixo */}
      <nav
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black border-t flex justify-around py-3 z-10"
        style={{ borderColor: "#C8102E" }}
      >
        <Link href="/" className="flex flex-col items-center gap-0.5 text-gray-400">
          <span className="text-lg">🏠</span>
          <span className="text-[11px] font-semibold">Início</span>
        </Link>
        <Link href="/aulas" className="flex flex-col items-center gap-0.5 text-white">
          <span className="text-lg">🎓</span>
          <span className="text-[11px] font-bold">Aulas</span>
        </Link>
        <Link href="/perfil" className="flex flex-col items-center gap-0.5 text-gray-400">
          <span className="text-lg">👤</span>
          <span className="text-[11px] font-semibold">Perfil</span>
        </Link>
      </nav>
    </main>
  );
}

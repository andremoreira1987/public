"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Aula = {
  id: number;
  titulo: string;
  duracao: string;
  ordem: number;
  video_url: string | null;
  progresso: number; // vem da tabela "progresso", 0 se ainda não existir
};

// 👉 Troque pela URL real do vídeo de boas-vindas (YouTube ou link direto .mp4)
const VIDEO_BOAS_VINDAS_URL = "SEU_VIDEO_AQUI";

// 👉 Troque pela URL real da playlist de Forró no Spotify
const PLAYLIST_SPOTIFY_URL = "https://open.spotify.com/playlist/6kuIZtUPvkHohmC8Z6t1Df?si=rGKbF2xbQ0yhbaazBdAs0g&utm_source=whatsapp&pi=2DmDcUIeRgmEf";

// Extrai o ID do vídeo a partir de qualquer formato de link do YouTube
function extrairIdYoutube(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

// Verifica se é um link direto de vídeo (ex: Cloudinary) e não do YouTube
function ehVideoDirecto(url: string | null): boolean {
  if (!url) return false;
  return !extrairIdYoutube(url) && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export default function Home() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [carregandoAulas, setCarregandoAulas] = useState(true);
  const [aulaAberta, setAulaAberta] = useState<Aula | null>(null);

  // Vídeo de boas-vindas: controla se o player está aberto
  const [mostrarVideoBoasVindas, setMostrarVideoBoasVindas] = useState(false);
  // Controla se o card/aviso ainda deve aparecer na Home
  const [exibirCardBoasVindas, setExibirCardBoasVindas] = useState(false);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.push("/login");
    }
  }, [carregando, usuario, router]);

  // Ao carregar, verifica se o usuário já assistiu ao vídeo de boas-vindas
  // (guardado no próprio aparelho, não precisa de banco de dados)
  useEffect(() => {
    const jaAssistiu = localStorage.getItem("vixeMaria_boasVindasAssistido");
    if (!jaAssistiu) {
      setExibirCardBoasVindas(true);
    }
  }, []);

  function marcarBoasVindasComoAssistido() {
    localStorage.setItem("vixeMaria_boasVindasAssistido", "sim");
    setMostrarVideoBoasVindas(false);
    setExibirCardBoasVindas(false);
  }

  // Busca aulas de Forró (nível iniciante) + progresso do usuário logado
  useEffect(() => {
    async function buscarAulas() {
      if (!usuario) return;

      const { data: aulasData, error: erroAulas } = await supabase
        .from("aulas")
        .select("id, titulo, duracao, ordem, video_url")
        .eq("ritmo", "Forró")
        .eq("nivel", "iniciante")
        .order("ordem", { ascending: true })
        .limit(3);

      if (erroAulas) {
        console.error("Erro ao buscar aulas:", erroAulas.message);
        setCarregandoAulas(false);
        return;
      }

      const { data: progressoData } = await supabase
        .from("progresso")
        .select("aula_id, percentual")
        .eq("usuario_id", usuario.id);

      const aulasComProgresso = (aulasData || []).map((aula) => {
        const prog = progressoData?.find((p) => p.aula_id === aula.id);
        return {
          ...aula,
          progresso: prog?.percentual ?? 0,
        };
      });

      setAulas(aulasComProgresso);
      setCarregandoAulas(false);
    }

    buscarAulas();
  }, [usuario]);

  const foto = usuario?.foto_perfil || "/perfil-padrao.png";
  const nome = usuario?.nome || "Visitante";
  const streak = usuario?.streak ?? 0;
  const ritmos = ["Forró"]; // apenas Forró disponível

  const getBadge = (progresso: number) => {
    if (progresso === 0) return { texto: "NOVO", cor: "#C8102E" };
    if (progresso < 100) return { texto: "EM ANDAMENTO", cor: "#F6B40E" };
    return { texto: "CONCLUÍDO", cor: "#2E7D32" };
  };

  if (carregando || !usuario) {
    return (
      <main
        className="min-h-screen max-w-md mx-auto flex items-center justify-center"
        style={{ background: "linear-gradient(180deg, #F6B40E 0%, #FBD15B 100%)" }}
      >
        <p className="text-black font-bold">Carregando...</p>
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
        className="bg-black p-3 fixed top-0 left-0 right-0 max-w-md mx-auto z-10 border-b-4 flex items-center justify-between gap-2"
        style={{ borderColor: "#C8102E" }}
      >
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="Vixe Maria" width={40} height={40} className="rounded-full" />
          <h1 className="text-lg font-extrabold text-white tracking-wide">VIXE MARIA</h1>
        </div>

        {/* Avatar do perfil - canto superior direito */}
        <Link
          href="/perfil"
          className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#F6B40E] shrink-0"
        >
          <Image src={foto} alt="Perfil" fill className="object-cover" />
        </Link>
      </header>

      {/* Conteúdo */}
      <div className="pt-24 p-4">
        {/* Saudação personalizada */}
        <h2 className="text-xl font-extrabold text-black mb-1">
          Bom treino, {nome}! 💪
        </h2>
        <p className="text-sm text-black font-medium mb-4">
          Vamos evoluir mais um pouco no Forró hoje?
        </p>

        {/* Card de vídeo de boas-vindas */}
        {exibirCardBoasVindas && (
          <button
            onClick={() => setMostrarVideoBoasVindas(true)}
            className="w-full text-left rounded-2xl shadow-xl mb-5 overflow-hidden active:scale-[0.97] transition relative border-2 border-[#F6B40E]"
            style={{ background: "linear-gradient(135deg, #1A1A1A 0%, #4A0E0E 100%)" }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                marcarBoasVindasComoAssistido();
              }}
              aria-label="Fechar"
              className="absolute top-2 right-2 z-10 text-white/70 text-lg leading-none bg-black/40 rounded-full w-6 h-6 flex items-center justify-center"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 p-4">
              <div className="bg-white/20 rounded-full p-3 backdrop-blur-sm shrink-0">
                <span className="text-white text-2xl">▶️</span>
              </div>
              <div>
                <p className="font-bold text-white text-sm">👋 Bem-vindo(a)! Veja como funciona</p>
                <p className="text-xs text-gray-300 mt-0.5">Assista em poucos minutos e aproveite melhor o app</p>
              </div>
            </div>
          </button>
        )}

        {/* Card de streak */}
        <div className="flex items-center justify-between bg-black rounded-xl p-4 mb-5 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔥</span>
            <div>
              <p className="text-xs text-gray-400">Sequência de prática</p>
              <p className="text-lg font-bold text-[#F6B40E]">{streak} dias seguidos!</p>
            </div>
          </div>
          <span className="text-xs text-gray-500">Continue assim</span>
        </div>

        {/* Ações rápidas: Motivação + Playlist lado a lado */}
        <h3 className="text-sm font-bold text-black mb-2">Ações rápidas</h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Link
            href="/motivacao"
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl p-4 shadow-xl active:scale-[0.97] transition border-2 border-[#F6B40E] text-center"
            style={{ background: "linear-gradient(135deg, #C8102E 0%, #1A1A1A 100%)" }}
          >
            <span className="text-2xl">💬</span>
            <p className="font-bold text-white text-xs leading-tight">Motivação diária</p>
            <p className="text-[10px] text-gray-300 leading-tight">Frase + desempenho</p>
          </Link>

          <a
            href={PLAYLIST_SPOTIFY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl p-4 shadow-xl active:scale-[0.97] transition border-2 border-[#1DB954] text-center"
            style={{ background: "linear-gradient(135deg, #1A1A1A 0%, #0D3B23 100%)" }}
          >
            <span className="text-2xl">🎵</span>
            <p className="font-bold text-white text-xs leading-tight">Playlist da aula</p>
            <p className="text-[10px] text-gray-300 leading-tight">Abrir no Spotify</p>
          </a>
        </div>

        {/* Ritmos disponíveis */}
        <h3 className="text-sm font-bold text-black mb-2">Ritmos disponíveis</h3>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {ritmos.map((ritmo, i) => (
            <span
              key={i}
              className="bg-black text-white text-sm font-semibold px-4 py-2 rounded-full whitespace-nowrap shrink-0 border-2 border-[#F6B40E] flex items-center gap-1.5 shadow-md"
            >
              🪘 {ritmo}
            </span>
          ))}
        </div>

        {/* Aulas em destaque */}
        <h2 className="text-lg font-bold mb-4 text-black flex items-center gap-1.5">
          🕺 Aulas de Forró em destaque
        </h2>

        {carregandoAulas && (
          <p className="text-black text-sm mb-4">Carregando aulas...</p>
        )}

        {!carregandoAulas && aulas.length === 0 && (
          <p className="text-black text-sm mb-4">
            Nenhuma aula encontrada ainda. Cadastre aulas no Supabase para vê-las aqui.
          </p>
        )}

        {aulas.map((aula) => {
          const badge = getBadge(aula.progresso);
          const videoId = extrairIdYoutube(aula.video_url);
          const videoDireto = ehVideoDirecto(aula.video_url);
          const capa = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;

          return (
            <button
              key={aula.id}
              onClick={() => (videoId || videoDireto) && setAulaAberta(aula)}
              className="w-full text-left rounded-2xl shadow-xl mb-5 overflow-hidden active:scale-[0.97] transition"
            >
              {/* Thumbnail */}
              <div
                className="h-32 flex items-center justify-center relative bg-cover bg-center"
                style={{
                  background: capa
                    ? `url(${capa}) center/cover no-repeat`
                    : "linear-gradient(135deg, #C8102E 0%, #4A0E0E 60%, #1A1A1A 100%)",
                }}
              >
                {/* Camada escura para legibilidade do badge/play */}
                <div className="absolute inset-0 bg-black/25" />

                {/* Badge de status */}
                <span
                  className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
                  style={{ backgroundColor: badge.cor }}
                >
                  {badge.texto}
                </span>

                <div className="bg-white/20 rounded-full p-4 backdrop-blur-sm z-10">
                  <span className="text-white text-3xl">▶️</span>
                </div>
              </div>

              {/* Info */}
              <div className="bg-black p-3.5">
                <p className="font-bold text-white">{aula.titulo}</p>
                <p className="text-sm text-gray-400 mb-2">{aula.duracao}</p>
                {/* Barra de progresso com percentual */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${aula.progresso}%`, background: "#F6B40E" }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#F6B40E] w-10 text-right">
                    {aula.progresso}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}

        {/* Card motivacional */}
        {aulas.length > 0 && (
          <div
            className="rounded-xl p-4 mb-2 text-center shadow-lg"
            style={{ background: "linear-gradient(135deg, #C8102E 0%, #1A1A1A 100%)" }}
          >
            <p className="text-white font-bold text-sm">
              🎉 Você está quase lá!
            </p>
            <p className="text-gray-300 text-xs mt-1">
              Complete mais {aulas.filter((a) => a.progresso < 100).length} aulas para fechar o módulo
            </p>
          </div>
        )}
      </div>

      {/* Modal do vídeo de boas-vindas */}
      {mostrarVideoBoasVindas && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={marcarBoasVindasComoAssistido}
        >
          <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <p className="text-white font-bold truncate pr-2">Bem-vindo(a) ao Vixe Maria</p>
              <button
                onClick={marcarBoasVindasComoAssistido}
                className="text-white text-2xl leading-none shrink-0"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              {ehVideoDirecto(VIDEO_BOAS_VINDAS_URL) ? (
                <video
                  className="w-full h-full"
                  src={VIDEO_BOAS_VINDAS_URL}
                  controls
                  autoPlay
                />
              ) : (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${extrairIdYoutube(VIDEO_BOAS_VINDAS_URL)}?autoplay=1`}
                  title="Vídeo de boas-vindas"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal do player */}
      {aulaAberta && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setAulaAberta(null)}
        >
          <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <p className="text-white font-bold truncate pr-2">{aulaAberta.titulo}</p>
              <button
                onClick={() => setAulaAberta(null)}
                className="text-white text-2xl leading-none shrink-0"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              {ehVideoDirecto(aulaAberta.video_url) ? (
                <video
                  className="w-full h-full"
                  src={aulaAberta.video_url || ""}
                  controls
                  autoPlay
                />
              ) : (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${extrairIdYoutube(aulaAberta.video_url)}?autoplay=1`}
                  title={aulaAberta.titulo}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Menu inferior fixo */}
      <nav
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black border-t flex justify-around py-4 z-10"
        style={{ borderColor: "#C8102E" }}
      >
        <Link href="/" className="text-sm font-bold text-white flex items-center gap-1">
          🏠 Início
        </Link>
        <Link href="/aulas" className="text-sm font-semibold text-gray-400 flex items-center gap-1">
          🎓 Aulas
        </Link>
        <Link href="/perfil" className="text-sm font-semibold text-gray-400 flex items-center gap-1">
          👤 Perfil
        </Link>
      </nav>
    </main>
  );
}

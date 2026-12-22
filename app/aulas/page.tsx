"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";

export default function Aulas() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const [fotoErro, setFotoErro] = useState(false);
  const foto = !fotoErro && usuario?.foto_perfil ? usuario.foto_perfil : "/perfil-padrao.png";
  const ritmos = ["Forró"];
  const ehVip = usuario?.plano === "vip";

  const [niveis, setNiveis] = useState({
    iniciante: { total: 0, completas: 0, progresso: 0 },
    intermediario: { total: 0 },
    avancado: { total: 0 },
  });
  const [carregandoNiveis, setCarregandoNiveis] = useState(true);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.push("/login");
    }
  }, [carregando, usuario, router]);

  useEffect(() => {
    async function buscarNiveis() {
      if (!usuario?.id) return;

      // As 3 buscas de nível não dependem uma da outra — rodam em paralelo
      // em vez de esperar cada "await" em sequência (isso cortava o tempo
      // de carregamento pela metade/terço).
      const [
        { data: aulasIniciante },
        { data: aulasIntermediario },
        { data: aulasAvancado },
      ] = await Promise.all([
        supabase.from("aulas").select("id").eq("ritmo", "Forró").eq("nivel", "iniciante"),
        supabase.from("aulas").select("id").eq("ritmo", "Forró").eq("nivel", "intermediario"),
        supabase.from("aulas").select("id").eq("ritmo", "Forró").eq("nivel", "avancado"),
      ]);

      const totalIniciante = aulasIniciante?.length ?? 0;

      const idsIniciante = (aulasIniciante ?? [])
        .map((a) => a.id)
        .filter((id): id is number => id !== null && id !== undefined);

      let completas = 0;
      if (idsIniciante.length > 0) {
        const { data: progressoData, error: erroProgresso } = await supabase
          .from("progresso")
          .select("aula_id, percentual")
          .eq("usuario_id", usuario.id)
          .in("aula_id", idsIniciante);

        if (erroProgresso) {
          console.error("Erro ao buscar progresso:", erroProgresso.message);
        } else {
          completas = progressoData?.filter((p) => p.percentual === 100).length ?? 0;
        }
      }

      const percentualGeral =
        totalIniciante > 0 ? Math.round((completas / totalIniciante) * 100) : 0;

      setNiveis({
        iniciante: {
          total: totalIniciante,
          completas,
          progresso: percentualGeral,
        },
        intermediario: { total: aulasIntermediario?.length ?? 0 },
        avancado: { total: aulasAvancado?.length ?? 0 },
      });
      setCarregandoNiveis(false);
    }

    buscarNiveis();
  }, [usuario]);

  if (carregando || !usuario || carregandoNiveis) {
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
          <Image
            src="/logo.png"
            alt="Vixe Maria"
            width={32}
            height={32}
            className="rounded-full shrink-0"
          />
          <h1 className="text-base font-extrabold text-white tracking-wide truncate">
            AULAS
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

        {/* Resumo do progresso geral */}
        <div className="bg-black rounded-xl p-4 mb-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-white">Seu nível em Forró</h2>
            <span className="text-xs font-bold text-[#F6B40E]">
              {niveis.iniciante.progresso}% concluído
            </span>
          </div>
          <p className="text-sm text-gray-400 mb-3">
            Você está em: <span className="font-bold text-white">Iniciante</span>
          </p>
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 rounded-full transition-all"
              style={{ width: `${niveis.iniciante.progresso}%`, background: "#F6B40E" }}
            />
          </div>
        </div>

        {ehVip && (
          <div
            className="rounded-xl p-3 mb-5 text-center shadow-lg flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #F6B40E 0%, #FBD15B 100%)" }}
          >
            <span className="text-lg">⭐</span>
            <p className="text-black font-bold text-sm">
              Plano VIP ativo — todos os níveis liberados!
            </p>
          </div>
        )}

        {/* Alongamentos - livre */}
        <Link href="/aulas/alongamento">
          <div
            className="rounded-2xl shadow-xl mb-6 overflow-hidden active:scale-[0.97] transition relative border-2"
            style={{ borderColor: "#2E7D32" }}
          >
            <span
              className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
              style={{ backgroundColor: "#2E7D32" }}
            >
              LIVRE
            </span>

            <div className="aspect-[16/9] relative">
              <Image
                src="/niveis/alongamento.png"
                alt="Alongamentos"
                fill
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(270deg, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%)" }}
              />
              <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-extrabold text-white text-lg tracking-wide">ALONGAMENTOS</p>
                  <span
                    className="w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#2E7D32" }}
                  />
                </div>
                <p className="text-gray-200 text-xs max-w-[160px]">
                  Aquecimento e mobilidade — faça antes de treinar
                </p>
              </div>
            </div>
          </div>
        </Link>

        {/* ===== NÍVEL INICIANTE — verde, texto à direita ===== */}
        <Link href="/aulas/iniciante">
          <div
            className="rounded-2xl shadow-xl mb-4 overflow-hidden active:scale-[0.97] transition relative border-2"
            style={{ borderColor: "#22C55E" }}
          >
            <span
              className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
              style={{ backgroundColor: "#22C55E" }}
            >
              EM ANDAMENTO
            </span>
            <span className="absolute top-2 right-2 z-10 text-xs font-bold text-white bg-black/50 px-2 py-1 rounded-full">
              {niveis.iniciante.completas}/{niveis.iniciante.total} aulas
            </span>

            <div className="aspect-[16/9] relative">
              <Image
                src="/niveis/iniciante.png"
                alt="Iniciante"
                fill
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(270deg, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%)" }}
              />
              <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-extrabold text-white text-lg tracking-wide">INICIANTE</p>
                  <span
                    className="w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#22C55E" }}
                  />
                </div>
                <p className="text-gray-200 text-xs mb-2">Passos básicos e fundamentos</p>
                <div className="flex items-center gap-2 w-[180px]">
                  <span className="text-xs font-bold text-white">{niveis.iniciante.progresso}%</span>
                  <div className="flex-1 bg-black/40 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${niveis.iniciante.progresso}%`, background: "#22C55E" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* ===== NÍVEL INTERMEDIÁRIO — dourado, texto à direita ===== */}
        {ehVip ? (
          <Link href="/aulas/intermediario">
            <div
              className="rounded-2xl shadow-xl mb-4 overflow-hidden active:scale-[0.97] transition relative border-2"
              style={{ borderColor: "#F6B40E" }}
            >
              <span
                className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
                style={{ backgroundColor: "#F6B40E", color: "#1A1A1A" }}
              >
                VIP LIBERADO
              </span>
              <span className="absolute top-2 right-2 z-10 text-xs font-bold text-white bg-black/50 px-2 py-1 rounded-full">
                {niveis.intermediario.total} aulas
              </span>
              <div className="aspect-[16/9] relative">
                <Image
                  src="/niveis/intermediario.png"
                  alt="Intermediário"
                  fill
                  className="object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(270deg, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%)" }}
                />
                <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-white text-lg tracking-wide">INTERMEDIÁRIO</p>
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: "#F6B40E" }}
                    />
                  </div>
                  <p className="text-gray-200 text-xs">Liberado pelo seu plano VIP</p>
                </div>
              </div>
            </div>
          </Link>
        ) : (
          <div
            className="rounded-2xl shadow-xl mb-4 overflow-hidden relative border-2"
            style={{ borderColor: "#F6B40E" }}
          >
            <span
              className="absolute top-2 left-2 z-10 text-[10px] font-bold px-2 py-1 rounded-full tracking-wide"
              style={{ backgroundColor: "#F6B40E", color: "#1A1A1A" }}
            >
              VIP
            </span>
            <span className="absolute top-2 right-2 z-10 text-2xl">🔒</span>
            <div className="aspect-[16/9] relative">
              <Image
                src="/niveis/intermediario.png"
                alt="Intermediário"
                fill
                className="object-cover grayscale"
              />
              <div className="absolute inset-0 bg-black/75" />
              <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-extrabold text-white text-lg tracking-wide">INTERMEDIÁRIO</p>
                  <span
                    className="w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#F6B40E" }}
                  />
                </div>
                <p className="text-gray-300 text-xs mb-3">Disponível apenas para assinantes VIP</p>
                <Link
                  href="/planos"
                  className="inline-block text-center text-xs font-bold text-black py-2 px-4 rounded-lg w-fit"
                  style={{ background: "#F6B40E" }}
                >
                  Assinar VIP
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ===== NÍVEL AVANÇADO — vermelho, texto à direita ===== */}
        {ehVip ? (
          <Link href="/aulas/avancado">
            <div
              className="rounded-2xl shadow-xl mb-5 overflow-hidden active:scale-[0.97] transition relative border-2"
              style={{ borderColor: "#DC2626" }}
            >
              <span
                className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
                style={{ backgroundColor: "#DC2626" }}
              >
                VIP LIBERADO
              </span>
              <span className="absolute top-2 right-2 z-10 text-xs font-bold text-white bg-black/50 px-2 py-1 rounded-full">
                {niveis.avancado.total} aulas
              </span>
              <div className="aspect-[16/9] relative">
                <Image
                  src="/niveis/avancado.png"
                  alt="Avançado"
                  fill
                  className="object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(270deg, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%)" }}
                />
                <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-white text-lg tracking-wide">AVANÇADO</p>
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: "#DC2626" }}
                    />
                  </div>
                  <p className="text-gray-200 text-xs">Liberado pelo seu plano VIP</p>
                </div>
              </div>
            </div>
          </Link>
        ) : (
          <div
            className="rounded-2xl shadow-xl mb-5 overflow-hidden relative border-2"
            style={{ borderColor: "#DC2626" }}
          >
            <span
              className="absolute top-2 left-2 z-10 text-[10px] font-bold text-white px-2 py-1 rounded-full tracking-wide"
              style={{ backgroundColor: "#DC2626" }}
            >
              VIP
            </span>
            <span className="absolute top-2 right-2 z-10 text-2xl">🔒</span>
            <div className="aspect-[16/9] relative">
              <Image
                src="/niveis/avancado.png"
                alt="Avançado"
                fill
                className="object-cover grayscale"
              />
              <div className="absolute inset-0 bg-black/75" />
              <div className="absolute inset-0 flex flex-col items-end justify-center text-right pr-4 pl-10">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-extrabold text-white text-lg tracking-wide">AVANÇADO</p>
                  <span
                    className="w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#DC2626" }}
                  />
                </div>
                <p className="text-gray-300 text-xs mb-3">Disponível apenas para assinantes VIP</p>
                <Link
                  href="/planos"
                  className="inline-block text-center text-xs font-bold text-black py-2 px-4 rounded-lg w-fit"
                  style={{ background: "#F6B40E" }}
                >
                  Assinar VIP
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Card motivacional */}
        <div
          className="rounded-xl p-4 mb-2 text-center shadow-lg"
          style={{ background: "linear-gradient(135deg, #C8102E 0%, #1A1A1A 100%)" }}
        >
          <p className="text-white font-bold text-sm">🎉 Você está indo bem!</p>
          <p className="text-gray-300 text-xs mt-1">Tenha uma ótima prática.</p>
        </div>
      </div>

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

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";

const TOTAL_AULAS_CURSO = 30;
const TOTAL_CONQUISTAS = 20;

const FRASES_MOTIVACIONAIS: string[] = [
  "Você não precisa dançar perfeitamente hoje. Precisa apenas dançar um pouco melhor do que ontem.",
  "O talento pode abrir uma porta, mas é a constância que permite atravessá-la.",
  "Quem pratica somente quando tem vontade entrega seu crescimento ao acaso.",
  "Cinco minutos de prática consciente valem mais do que uma hora esperando a motivação aparecer.",
  "A evolução não acontece no dia em que você aprende um passo novo, mas nos dias em que decide não desistir de repeti-lo.",
  "Não espere ter tempo para praticar. Entenda que praticar é uma forma de valorizar o seu tempo.",
  "O segredo não está em fazer muito de uma vez, mas em não abandonar aquilo que deseja conquistar.",
  "Cada repetição é uma conversa silenciosa entre você e a pessoa que deseja se tornar.",
  "Quem respeita os pequenos começos não precisa temer a distância até grandes conquistas.",
  "A dança que você deseja apresentar amanhã está sendo construída pelas escolhas que faz hoje.",
  "Uma árvore não cresce puxando seus próprios galhos. Ela cresce fortalecendo suas raízes. Na dança, acontece o mesmo.",
  "Não compare seu primeiro passo com o centésimo passo de outra pessoa.",
  "O tempo que você leva para aprender não determina até onde você pode chegar.",
  "Há movimentos que o corpo aprende pela repetição e outros que a mente precisa aprender pela paciência.",
  "A pressa faz você querer chegar. A consciência ensina você a perceber o caminho.",
  "Não existe atraso quando você está comprometido com a própria evolução.",
  "Assim como a água contorna as pedras, aprenda a encontrar caminhos quando a dificuldade aparecer.",
  "Seu ritmo não precisa ser igual ao de ninguém. O importante é não parar de evoluir.",
  "Às vezes, aquilo que parece falta de habilidade é apenas uma habilidade que ainda não amadureceu.",
  "Não lute contra o processo. Aprenda a fazer parte dele.",
  "O erro não é o contrário do aprendizado. Muitas vezes, é exatamente o caminho até ele.",
  "Quem tem medo de errar acaba prisioneiro daquilo que ainda não sabe fazer.",
  "Não tenha vergonha de ser iniciante. Tenha orgulho de ter coragem para começar.",
  "A pessoa que nunca erra talvez seja apenas aquela que nunca se permite tentar algo novo.",
  "Seu corpo não precisa de críticas a cada movimento. Precisa de oportunidades para aprender.",
  "Não transforme um passo errado em uma sentença sobre sua capacidade.",
  "A liberdade começa quando você deixa de dançar preocupado com o julgamento dos outros.",
  "Não espere perder o medo para começar. Comece e permita que a experiência ensine você a enfrentá-lo.",
  "O verdadeiro progresso acontece quando você consegue errar sem perder a vontade de continuar.",
  "Você não está aqui para provar que sabe dançar. Está aqui para descobrir tudo aquilo que ainda pode aprender.",
  "Quando sua mente está preocupada com o próximo passo, você deixa de sentir a beleza do passo que está dançando agora.",
  "Dançar não é apenas movimentar o corpo. É aprender a estar presente dentro dele.",
  "O corpo revela aquilo que a mente muitas vezes não consegue expressar em palavras.",
  "Não dance apenas para acertar os movimentos. Dance para perceber o que acontece dentro de você.",
  "A música não exige que você seja perfeito. Ela convida você a participar.",
  "Quando você deixa de competir com os outros, começa a descobrir sua própria dança.",
  "A verdadeira conexão começa quando você deixa de pensar somente em si e passa a perceber quem dança com você.",
  "O movimento mais bonito nem sempre é o mais difícil. Às vezes, é aquele feito com mais consciência.",
  "Aprenda a ouvir a música antes de tentar dominá-la.",
  "A dança ensina uma lição que ultrapassa a pista: estar inteiro naquilo que você escolheu viver.",
  "A maior conquista não é conseguir executar um movimento difícil. É perceber que você já não é a mesma pessoa que tinha medo de tentar.",
  "Cada vez que você supera uma dificuldade na dança, descobre um pouco mais sobre sua capacidade de superar dificuldades na vida.",
  "Não é necessário vencer ninguém na pista. A única disputa que realmente importa é com os limites que você acreditava serem definitivos.",
  "A dança não transforma apenas quem aprende a movimentar os pés, mas também quem aprende a movimentar suas próprias crenças.",
  "Você pode até começar uma aula querendo aprender a dançar, mas talvez termine descobrindo uma nova maneira de enxergar a vida.",
  "Não espere que alguém reconheça sua evolução para começar a acreditar nela.",
  "A pessoa que você deseja ser não nasce de grandes promessas, mas de pequenas atitudes repetidas.",
  "Quando você muda sua maneira de enxergar as dificuldades, muda também sua maneira de enfrentá-las.",
  "Não permita que a falta de prática se transforme em falta de confiança. Reconstrua as duas, um movimento de cada vez.",
  "A dança termina quando a música acaba. Mas a disciplina, a confiança e a coragem que você desenvolve nela podem acompanhar você por toda a vida.",
];

function sortearFrase(): string {
  return FRASES_MOTIVACIONAIS[Math.floor(Math.random() * FRASES_MOTIVACIONAIS.length)];
}

export default function MotivacaoDiaria() {
  const { usuario, carregando } = useAuth();
  const router = useRouter();

  const [fraseAtual, setFraseAtual] = useState("");
  const [totalAulasCompletas, setTotalAulasCompletas] = useState(0);
  const [totalConquistas, setTotalConquistas] = useState(0);
  const [carregandoDados, setCarregandoDados] = useState(true);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.push("/login");
    }
  }, [carregando, usuario, router]);

  // Sorteia UMA frase por visita (sem opção de trocar)
  useEffect(() => {
    setFraseAtual(sortearFrase());
  }, []);

  useEffect(() => {
    async function buscarDados() {
      if (!usuario) return;

      const { data: progressoData } = await supabase
        .from("progresso")
        .select("percentual")
        .eq("usuario_id", usuario.id);

      const completas = (progressoData || []).filter((p) => p.percentual === 100).length;
      setTotalAulasCompletas(completas);

      const { data: conquistasData } = await supabase
        .from("conquistas")
        .select("codigo")
        .eq("user_id", usuario.id);

      setTotalConquistas((conquistasData || []).length);
      setCarregandoDados(false);
    }

    buscarDados();
  }, [usuario]);

  function compartilharWhatsApp() {
    const texto = `"${fraseAtual}"\n\n💃 Vixe Maria - Escola de Dança`;
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank");
  }

  async function compartilharInstagram() {
    const texto = `"${fraseAtual}"\n\n💃 Vixe Maria - Escola de Dança`;

    // Instagram não tem API de compartilhamento de texto direto.
    // Usamos o menu nativo de compartilhamento do aparelho (inclui Instagram).
    if (navigator.share) {
      try {
        await navigator.share({ text: texto });
      } catch {
        // Usuário cancelou o compartilhamento, não faz nada
      }
    } else {
      // Fallback: copia a frase para a área de transferência
      await navigator.clipboard.writeText(texto);
      alert("Frase copiada! Cole no Instagram Stories ou onde preferir.");
    }
  }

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

  const streak = usuario?.streak ?? 0;
  const percentualCurso = Math.min(
    100,
    Math.round((totalAulasCompletas / TOTAL_AULAS_CURSO) * 100)
  );

  return (
    <main
      className="pb-24 min-h-screen max-w-md mx-auto relative"
      style={{ background: "linear-gradient(180deg, #F6B40E 0%, #FBD15B 100%)" }}
    >
      {/* Topo fixo */}
      <header
        className="bg-black p-4 fixed top-0 left-0 right-0 max-w-md mx-auto z-10 border-b-4 flex items-center gap-3"
        style={{ borderColor: "#C8102E" }}
      >
        <Link href="/" className="text-white text-lg">←</Link>
        <h1 className="text-lg font-extrabold text-white tracking-wide">MOTIVAÇÃO DIÁRIA</h1>
      </header>

      <div className="pt-24 p-4">
        {/* Card da frase */}
        <div
          className="rounded-3xl p-6 mb-6 shadow-2xl border-2 border-[#F6B40E] text-center"
          style={{ background: "linear-gradient(160deg, #1A1A1A 0%, #4A0E0E 100%)" }}
        >
          <p className="text-4xl mb-3">💬</p>
          <p className="text-white font-semibold text-base leading-relaxed italic mb-5">
            “{fraseAtual}”
          </p>

          {/* Botões de compartilhamento */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={compartilharWhatsApp}
              className="flex items-center gap-2 text-sm font-bold text-white px-4 py-2 rounded-full active:scale-95 transition"
              style={{ background: "#25D366" }}
            >
              📲 WhatsApp
            </button>
            <button
              onClick={compartilharInstagram}
              className="flex items-center gap-2 text-sm font-bold text-white px-4 py-2 rounded-full active:scale-95 transition"
              style={{ background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF, #515BD4)" }}
            >
              📸 Instagram
            </button>
          </div>
        </div>

        {/* Índice de desempenho */}
        <h2 className="text-sm font-bold text-black mb-3 uppercase tracking-wide">
          Seu desempenho até aqui
        </h2>

        {carregandoDados ? (
          <p className="text-black text-sm mb-4">Carregando seu progresso...</p>
        ) : (
          <div className="bg-black rounded-2xl p-5 mb-5 shadow-lg grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-2xl font-extrabold text-[#F6B40E]">{totalAulasCompletas}</p>
              <p className="text-[10px] text-gray-400 mt-1">Aulas concluídas</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#F6B40E]">{percentualCurso}%</p>
              <p className="text-[10px] text-gray-400 mt-1">Do curso</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#F6B40E]">{streak}</p>
              <p className="text-[10px] text-gray-400 mt-1">Dias seguidos</p>
            </div>
          </div>
        )}

        {/* Atalho pra conquistas */}
        <Link
          href="/perfil/conquistas"
          className="flex items-center justify-between bg-gradient-to-r from-[#F6B40E] to-[#FBD15B] text-black rounded-2xl p-4 mb-6 font-bold text-sm shadow-lg active:scale-[0.98] transition"
        >
          <span className="flex items-center gap-2">
            🏆 {totalConquistas} de {TOTAL_CONQUISTAS} conquistas desbloqueadas
          </span>
          <span>→</span>
        </Link>

        {/* Card motivacional extra */}
        <div
          className="rounded-xl p-4 text-center shadow-lg"
          style={{ background: "linear-gradient(135deg, #C8102E 0%, #1A1A1A 100%)" }}
        >
          <p className="text-white font-bold text-sm">🕺 Continue firme!</p>
          <p className="text-gray-300 text-xs mt-1">
            Cada aula é um passo a mais na sua evolução no forró.
          </p>
        </div>
      </div>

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
        <Link href="/perfil" className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-gray-400">
          <span className="text-lg">👤</span>
          Perfil
        </Link>
      </nav>
    </main>
  );
}

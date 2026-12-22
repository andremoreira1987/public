import { supabase } from "@/lib/supabase";

// Envia pro Supabase o tempo assistido de uma aula, de forma acumulativa,
// e atualiza o streak real do usuário (sequência de dias seguidos praticando).
//
// Regra do tempo: só soma o tempo SE o novo valor for maior que o já salvo,
// evitando que um replay do início zere o progresso.
//
// Regra do streak:
// - Se a última atividade foi HOJE -> não mexe (já contou hoje).
// - Se foi ONTEM -> soma +1 no streak.
// - Se foi antes de ontem (ou nunca) -> zera e começa em 1.
export async function registrarTempoAssistido(
  usuarioId: string,
  aulaId: string,
  segundosAtuais: number
) {
  const { data: existente, error: erroConsulta } = await supabase
    .from("progresso")
    .select("segundos_assistidos")
    .eq("user_id", usuarioId)
    .eq("aula_id", aulaId)
    .maybeSingle();

  if (erroConsulta) {
    console.error("Erro ao consultar progresso:", erroConsulta.message);
    return;
  }

  const segundosSalvos = existente?.segundos_assistidos ?? 0;
  if (segundosAtuais <= segundosSalvos) return; // não regride

  const { error } = await supabase.from("progresso").upsert(
    {
      user_id: usuarioId,
      aula_id: aulaId,
      segundos_assistidos: segundosAtuais,
    },
    { onConflict: "user_id,aula_id" }
  );

  if (error) {
    console.error("Erro ao salvar tempo assistido:", error.message);
    return;
  }

  await atualizarStreak(usuarioId);
}

async function atualizarStreak(usuarioId: string) {
  const { data: usuario, error: erroUsuario } = await supabase
    .from("usuarios")
    .select("streak, ultima_atividade")
    .eq("id", usuarioId)
    .maybeSingle();

  if (erroUsuario || !usuario) {
    console.error("Erro ao buscar streak:", erroUsuario?.message);
    return;
  }

  const hoje = new Date();
  const hojeStr = hoje.toISOString().split("T")[0];

  if (usuario.ultima_atividade === hojeStr) {
    return; // já praticou hoje, não mexe no streak
  }

  const ontem = new Date(hoje);
  ontem.setDate(hoje.getDate() - 1);
  const ontemStr = ontem.toISOString().split("T")[0];

  const novoStreak =
    usuario.ultima_atividade === ontemStr ? (usuario.streak ?? 0) + 1 : 1;

  const { error: erroUpdate } = await supabase
    .from("usuarios")
    .update({ streak: novoStreak, ultima_atividade: hojeStr })
    .eq("id", usuarioId);

  if (erroUpdate) {
    console.error("Erro ao atualizar streak:", erroUpdate.message);
  }
}

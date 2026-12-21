import { supabase } from "@/lib/supabase";

// Envia pro Supabase o tempo assistido de uma aula, de forma acumulativa.
// Chame isso periodicamente (ex: a cada 10s) e ao pausar/sair do vídeo.
//
// Regra: só soma o tempo SE o novo valor for maior que o já salvo,
// evitando que um replay do início zere o progresso.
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

  if (error) console.error("Erro ao salvar tempo assistido:", error.message);
}

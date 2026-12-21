import { supabase } from "./supabase";

// Migração única: lê a chave antiga do localStorage, grava no Supabase
// e limpa o localStorage — evita que o dado fique "preso" só no aparelho
// e divergente do que está no banco (fonte de verdade).
//
// Chamar sempre DEPOIS de confirmar que há usuário autenticado (userId vindo
// de supabase.auth.getUser(), nunca presumido).
export async function migrarDadosLocais(userId: string) {
  if (typeof window === "undefined") return; // nunca roda no servidor

  const CHAVE_BOAS_VINDAS = "vixeMaria_boasVindasAssistido";
  const jaAssistiuLocal = localStorage.getItem(CHAVE_BOAS_VINDAS);

  if (jaAssistiuLocal === "sim") {
    const { error } = await supabase
      .from("usuarios")
      .update({ boas_vindas_assistido: true })
      .eq("id", userId);

    if (!error) {
      localStorage.removeItem(CHAVE_BOAS_VINDAS);
    } else {
      console.error("Erro ao migrar boas-vindas:", error.message);
    }
  }

  // Marca que a migração já rodou pra esse usuário neste aparelho,
  // evitando reprocessar localStorage vazio a cada login.
  localStorage.setItem(`vixeMaria_migrado_${userId}`, "1");
}

// Verifica (via Supabase, NUNCA via localStorage) se o usuário já viu o vídeo
export async function buscarBoasVindas(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("usuarios")
    .select("boas_vindas_assistido")
    .eq("id", userId)
    .single();

  if (error || !data) return false;
  return !!data.boas_vindas_assistido;
}

// Marca como assistido direto no Supabase (fonte de verdade)
export async function marcarBoasVindasAssistido(userId: string) {
  const { error } = await supabase
    .from("usuarios")
    .update({ boas_vindas_assistido: true })
    .eq("id", userId);

  if (error) console.error("Erro ao salvar boas-vindas:", error.message);
}

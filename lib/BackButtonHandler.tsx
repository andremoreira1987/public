"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { App } from "@capacitor/app";

// Controla o botão físico/gesto de "voltar" do Android dentro do app.
// Regra:
// 1. Se existir histórico de navegação (não está na Home), volta a tela anterior.
// 2. Se já estiver na Home ("/"), mostra uma confirmação antes de fechar o app.
// Sem isso, o Android simplesmente minimiza/fecha o app na primeira tela.
export default function BackButtonHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let listenerHandle: { remove: () => void } | undefined;

    App.addListener("backButton", () => {
      const estaNaHome = pathname === "/";

      if (!estaNaHome) {
        router.back();
        return;
      }

      // Já está na Home: pergunta antes de sair
      const confirmarSaida = window.confirm("Deseja sair do app?");
      if (confirmarSaida) {
        App.exitApp();
      }
    }).then((handle) => {
      listenerHandle = handle;
    });

    return () => {
      listenerHandle?.remove();
    };
  }, [pathname, router]);

  return null;
}

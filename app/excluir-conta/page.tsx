export default function ExcluirConta() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 max-w-2xl mx-auto text-gray-800">
      <h1 className="text-2xl font-bold mb-6 text-yellow-600">
        Exclusão de Conta — Vixe Maria
      </h1>

      <p className="mb-4">
        Para excluir sua conta do app <strong>Vixe Maria</strong>, envie um
        e-mail para{" "}
        <a
          href="mailto:vixemariaescoladedanca@gmail.com"
          className="text-blue-600 underline"
        >
          vixemariaescoladedanca@gmail.com
        </a>{" "}
        com o assunto <strong>&quot;Exclusão de conta&quot;</strong>,
        informando o e-mail cadastrado no app.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        O que será excluído
      </h2>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Nome e foto de perfil</li>
        <li>E-mail cadastrado</li>
        <li>Progresso nas aulas</li>
        <li>Histórico de plano (VIP/Free)</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        O que pode ser mantido
      </h2>
      <p className="mb-4">
        Dados de pagamento podem ser retidos por até 5 anos, conforme
        exigência fiscal da legislação brasileira.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">Prazo</h2>
      <p>
        O pedido de exclusão será processado em até <strong>15 dias úteis</strong>{" "}
        após o recebimento do e-mail.
      </p>
    </main>
  );
}

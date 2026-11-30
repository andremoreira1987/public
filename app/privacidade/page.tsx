export default function PoliticaDePrivacidade() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 max-w-2xl mx-auto text-gray-800">
      <h1 className="text-2xl font-bold mb-6 text-yellow-600">
        Política de Privacidade — Vixe Maria
      </h1>

      <p className="mb-4">
        Última atualização: 30 de novembro de 2026.
      </p>

      <p className="mb-4">
        Esta Política de Privacidade descreve como o aplicativo{" "}
        <strong>Vixe Maria</strong> coleta, usa e protege os dados dos
        usuários.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        1. Dados que coletamos
      </h2>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Nome</li>
        <li>E-mail</li>
        <li>Foto de perfil (opcional)</li>
        <li>Progresso nas aulas</li>
        <li>Informações de pagamento (processadas pelo Mercado Pago)</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        2. Como usamos os dados
      </h2>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Criar e gerenciar sua conta</li>
        <li>Autenticar seu login</li>
        <li>Salvar seu progresso nas aulas</li>
        <li>Processar pagamentos de planos VIP</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        3. Compartilhamento de dados
      </h2>
      <p className="mb-4">
        Não vendemos nem compartilhamos seus dados pessoais com terceiros
        para fins de publicidade. Dados de pagamento são processados
        diretamente pelo <strong>Mercado Pago</strong>, sob a política de
        privacidade própria deles.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        4. Segurança dos dados
      </h2>
      <p className="mb-4">
        Seus dados são armazenados de forma segura no Supabase e transmitidos
        sempre via conexão criptografada (HTTPS/TLS).
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">
        5. Exclusão de dados
      </h2>
      <p className="mb-4">
        Você pode solicitar a exclusão da sua conta e dos seus dados a
        qualquer momento. Veja como em nossa{" "}
        <a href="/excluir-conta" className="text-blue-600 underline">
          página de exclusão de conta
        </a>
        .
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-2">6. Contato</h2>
      <p>
        Em caso de dúvidas sobre esta Política de Privacidade, envie um
        e-mail para{" "}
        <a
          href="mailto:vixemariaescoladedanca@gmail.com"
          className="text-blue-600 underline"
        >
          vixemariaescoladedanca@gmail.com
        </a>
        .
      </p>
    </main>
  );
}

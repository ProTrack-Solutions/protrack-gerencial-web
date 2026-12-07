import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { COMPANY, LEGAL_VERSIONS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description:
    "Como o ProTrack Gerencial coleta, usa, compartilha e protege dados pessoais, de acordo com a LGPD.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Política de privacidade"
      version={LEGAL_VERSIONS.privacy}
      intro={
        <p>
          Esta política explica quais dados pessoais o {COMPANY.brand} trata,
          por que, com quem compartilha e quais são os seus direitos, conforme
          a Lei Geral de Proteção de Dados (Lei 13.709/2018, “LGPD”) e o Marco
          Civil da Internet (Lei 12.965/2014).
        </p>
      }
    >
      <Section id="quem-somos" title="1. Quem somos">
        <p>
          O {COMPANY.brand} é operado por <strong>{COMPANY.legalName}</strong>,
          {COMPANY.documentLabel} nº {COMPANY.document}, com endereço em{" "}
          {COMPANY.address} (“ProTrack”, “nós”).
        </p>
        <p>
          Encarregado pelo tratamento de dados pessoais (DPO):{" "}
          {COMPANY.dpoName}, e-mail{" "}
          <a href={`mailto:${COMPANY.dpoEmail}`}>{COMPANY.dpoEmail}</a>.
        </p>
      </Section>

      <Section id="papeis" title="2. Nosso papel em cada tipo de dado">
        <ul>
          <li>
            <strong>Controladores:</strong> somos responsáveis pelos dados do
            site, do cadastro da sua empresa, dos usuários do sistema e da
            cobrança da assinatura.
          </li>
          <li>
            <strong>Operadores:</strong> os dados que a sua empresa registra no
            sistema sobre os <em>clientes dela</em>, fornecedores e
            funcionários (por exemplo nome, CPF, telefone, endereço e histórico
            de compras) pertencem à sua empresa, que é a controladora. Nós só
            tratamos esses dados para prestar o serviço, conforme as instruções
            dela e os <Link href="/termos">Termos de uso</Link>. Pedidos dos
            titulares sobre esses dados devem ser feitos à empresa com quem
            eles se relacionam; nós a apoiamos no atendimento.
          </li>
        </ul>
      </Section>

      <Section id="dados" title="3. Quais dados coletamos">
        <ul>
          <li>
            <strong>Cadastro da empresa:</strong> razão social, nome fantasia,
            CNPJ, e-mail, telefone, site (opcional), endereço e fuso horário.
          </li>
          <li>
            <strong>Usuários:</strong> nome, e-mail, nome de usuário e senha
            (guardada apenas como hash, nunca em texto puro), perfil e
            departamento.
          </li>
          <li>
            <strong>Pagamento:</strong> os dados do cartão são enviados
            diretamente à Stripe. Guardamos apenas bandeira, últimos 4 dígitos
            e validade, e o histórico de faturas.
          </li>
          <li>
            <strong>Acesso e segurança:</strong> endereço IP, navegador, data e
            hora de login, sessões ativas e registros de auditoria (quem criou
            ou alterou cada informação).
          </li>
          <li>
            <strong>Aceite dos documentos:</strong> versão dos Termos e desta
            Política aceita, data, hora, IP e navegador.
          </li>
          <li>
            <strong>Assistente Bia:</strong> mensagens enviadas ao assistente e
            o histórico das conversas.
          </li>
          <li>
            <strong>Atendimento:</strong> mensagens trocadas com o suporte.
          </li>
          <li>
            <strong>Navegação no site:</strong> somente com o seu
            consentimento, estatísticas do Google Analytics (veja a{" "}
            <Link href="/cookies">Política de cookies</Link>).
          </li>
        </ul>
      </Section>

      <Section id="finalidades" title="4. Para que usamos e com qual base legal">
        <ul>
          <li>
            <strong>Prestar o serviço, criar a conta e cobrar a assinatura</strong>{" "}
            — execução de contrato (LGPD art. 7º, V).
          </li>
          <li>
            <strong>Guardar registros de acesso por 6 meses e documentos
            fiscais pelo prazo legal</strong> — cumprimento de obrigação legal
            (art. 7º, II; Marco Civil art. 15).
          </li>
          <li>
            <strong>Segurança, prevenção a fraudes, suporte e melhoria do
            produto</strong> — legítimo interesse (art. 7º, IX), sempre
            respeitando os seus direitos.
          </li>
          <li>
            <strong>Estatísticas de uso do site (Google Analytics)</strong> —
            consentimento (art. 7º, I), que pode ser retirado a qualquer
            momento.
          </li>
          <li>
            <strong>Defesa em processos</strong> — exercício regular de
            direitos (art. 7º, VI).
          </li>
        </ul>
        <p>Não vendemos dados pessoais e não os usamos para publicidade de terceiros.</p>
      </Section>

      <Section id="compartilhamento" title="5. Com quem compartilhamos">
        <p>Somente com fornecedores necessários para o serviço funcionar:</p>
        <ul>
          <li><strong>Stripe</strong> — processamento de pagamentos e prevenção a fraudes.</li>
          <li><strong>Meta (WhatsApp Business)</strong> — envio de mensagens, quando a sua empresa ativa a integração.</li>
          <li><strong>Hostinger</strong> — hospedagem dos servidores da aplicação e do banco de dados.</li>
          <li><strong>Resend</strong> — envio de e-mails do sistema (como recuperação de senha e avisos).</li>
          <li><strong>Assistente Bia</strong> — [PREENCHER provedor de IA], que processa as mensagens enviadas ao assistente.</li>
          <li><strong>Google Analytics</strong> — apenas com o seu consentimento.</li>
          <li><strong>Autoridades públicas</strong> — quando houver obrigação legal ou ordem judicial.</li>
        </ul>
        <p>
          Esses fornecedores só podem usar os dados para as finalidades
          contratadas e devem protegê-los de forma compatível com a LGPD.
        </p>
      </Section>

      <Section id="transferencia" title="6. Transferência internacional">
        <p>
          Alguns fornecedores (como Stripe, Google, Meta e Resend) podem processar
          dados fora do Brasil. Nesses casos, a transferência segue o art. 33
          da LGPD, com cláusulas contratuais e garantias de proteção
          adequadas.
        </p>
      </Section>

      <Section id="retencao" title="7. Por quanto tempo guardamos">
        <ul>
          <li>
            Enquanto a conta existir. Se a assinatura for cancelada, os dados
            ficam guardados para permitir a reativação, e você pode pedir o
            encerramento definitivo da conta a qualquer momento.
          </li>
          <li>
            Após a exclusão de um usuário ou o encerramento da conta da
            empresa, os dados ficam guardados por <strong>90 dias</strong>{" "}
            (para desfazer exclusões por engano e permitir a exportação) e
            depois são <strong>anonimizados automaticamente</strong>.
          </li>
          <li>Registros de acesso: 6 meses (Marco Civil da Internet).</li>
          <li>
            Faturas e dados de cobrança: pelo prazo exigido pela legislação
            fiscal (em regra, 5 anos).
          </li>
        </ul>
      </Section>

      <Section id="direitos" title="8. Seus direitos">
        <p>Conforme o art. 18 da LGPD, você pode pedir, a qualquer momento:</p>
        <ul>
          <li>confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>correção de dados incompletos, inexatos ou desatualizados;</li>
          <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;</li>
          <li>portabilidade dos dados;</li>
          <li>eliminação dos dados tratados com base no consentimento;</li>
          <li>informação sobre com quem compartilhamos seus dados;</li>
          <li>revogação do consentimento e oposição a tratamentos;</li>
          <li>revisão de decisões tomadas apenas com base em tratamento automatizado.</li>
        </ul>
        <p>
          <strong>Como pedir:</strong> usuários logados podem baixar uma cópia
          dos seus dados em <em>Configurações › Segurança › Baixar meus
          dados</em>. Para os demais pedidos, escreva para{" "}
          <a href={`mailto:${COMPANY.dpoEmail}`}>{COMPANY.dpoEmail}</a>.
          Respondemos em até 15 dias. Você também pode reclamar à Autoridade
          Nacional de Proteção de Dados (ANPD), em{" "}
          <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">
            gov.br/anpd
          </a>
          .
        </p>
      </Section>

      <Section id="seguranca" title="9. Segurança">
        <p>
          Usamos conexão criptografada (HTTPS), senhas com hash, cookies de
          sessão protegidos, controle de acesso por perfis e departamentos e
          registros de auditoria. Nenhum sistema é totalmente imune a falhas;
          se ocorrer um incidente de segurança com risco relevante,
          comunicaremos a ANPD e os titulares afetados, conforme o art. 48 da
          LGPD.
        </p>
      </Section>

      <Section id="menores" title="10. Menores de idade">
        <p>
          O {COMPANY.brand} é um serviço para empresas e não se destina a
          menores de 18 anos.
        </p>
      </Section>

      <Section id="alteracoes" title="11. Alterações desta política">
        <p>
          Podemos atualizar esta política. Mudanças relevantes serão avisadas
          por e-mail ou dentro do sistema antes de entrarem em vigor, e a
          versão e a data no topo desta página serão atualizadas.
        </p>
      </Section>
    </LegalPage>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { COMPANY, LEGAL_VERSIONS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Termos de uso",
  description:
    "Regras de uso do ProTrack Gerencial: cadastro, planos, cobrança, cancelamento, dados e responsabilidades.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Termos de uso"
      version={LEGAL_VERSIONS.terms}
      intro={
        <p>
          Estes Termos regulam o uso do {COMPANY.brand}, oferecido por{" "}
          <strong>{COMPANY.legalName}</strong> ({COMPANY.documentLabel} {COMPANY.document}). Ao criar
          uma conta você declara que leu e concorda com estes Termos e com a{" "}
          <Link href="/privacidade">Política de privacidade</Link>.
        </p>
      }
    >
      <Section id="servico" title="1. O serviço">
        <p>
          O {COMPANY.brand} é um sistema de gestão na nuvem (software como
          serviço) para controle de estoque, vendas, clientes, financeiro,
          cobranças e relatórios, acessado pelo navegador ou aplicativo. As
          funções disponíveis dependem do plano contratado.
        </p>
      </Section>

      <Section id="conta" title="2. Cadastro e conta">
        <ul>
          <li>A conta é da empresa (pessoa jurídica) identificada pelo CNPJ informado.</li>
          <li>Quem faz o cadastro declara ter 18 anos ou mais e poderes para contratar em nome da empresa.</li>
          <li>Os dados informados devem ser verdadeiros e mantidos atualizados.</li>
          <li>
            Login e senha são pessoais. A empresa é responsável pelos usuários
            que cria, pelas permissões que concede e pelo que é feito com
            essas credenciais.
          </li>
        </ul>
      </Section>

      <Section id="planos" title="3. Planos, teste grátis e pagamento">
        <ul>
          <li>
            A assinatura é cobrada de forma recorrente (mensal ou anual) no
            cartão cadastrado, por meio da Stripe, e renova automaticamente
            até ser cancelada.
          </li>
          <li>
            Planos com teste grátis não são cobrados durante o teste. Se você
            não cancelar antes do fim, a primeira cobrança acontece na data
            informada no cadastro.
          </li>
          <li>
            Serviços cobrados por uso (como mensagens de WhatsApp acima da
            franquia do plano) são faturados conforme o consumo.
          </li>
          <li>
            Mudanças de preço são avisadas com pelo menos 30 dias de
            antecedência e valem a partir do ciclo seguinte.
          </li>
          <li>
            Sem pagamento, o acesso pode ser suspenso após aviso. Os dados não
            são apagados durante a suspensão.
          </li>
        </ul>
      </Section>

      <Section id="cancelamento" title="4. Cancelamento e reembolso">
        <p>
          Você pode cancelar a qualquer momento em{" "}
          <em>Configurações › Assinatura</em>, sem multa ou fidelidade. O
          acesso continua até o fim do período já pago. As regras de
          arrependimento e reembolso estão na{" "}
          <Link href="/reembolso">Política de cancelamento e reembolso</Link>.
        </p>
      </Section>

      <Section id="uso" title="5. Uso permitido">
        <p>É proibido usar o serviço para:</p>
        <ul>
          <li>atividades ilegais, fraude ou violação de direitos de terceiros;</li>
          <li>enviar mensagens não solicitadas (spam) ou em desacordo com as políticas do WhatsApp;</li>
          <li>tentar acessar dados de outras empresas, burlar limites do plano ou atacar a infraestrutura;</li>
          <li>copiar, revender ou fazer engenharia reversa do sistema.</li>
        </ul>
        <p>O descumprimento pode levar à suspensão ou ao encerramento da conta.</p>
      </Section>

      <Section id="dados-cliente" title="6. Dados que a sua empresa registra">
        <ul>
          <li>
            Os dados inseridos no sistema (clientes, vendas, produtos,
            financeiro) pertencem à sua empresa. Em relação aos dados pessoais
            dos clientes dela, a sua empresa é a <strong>controladora</strong>{" "}
            e o ProTrack é o <strong>operador</strong> (LGPD art. 5º, VI e
            VII).
          </li>
          <li>
            A sua empresa é responsável por ter base legal para tratar esses
            dados, por informar os seus clientes e por atender aos pedidos
            deles. O ProTrack trata esses dados apenas para prestar o serviço,
            segue as instruções da empresa e a apoia no atendimento aos
            titulares e em incidentes de segurança.
          </li>
          <li>
            Para enviar cobranças e avisos por WhatsApp, a empresa deve ter a
            autorização (opt-in) dos destinatários, conforme as políticas da
            Meta.
          </li>
          <li>
            Ao encerrar a conta, a empresa tem <strong>90 dias</strong> para
            exportar os seus dados pelos relatórios do sistema. Depois desse
            prazo, os dados pessoais são anonimizados ou eliminados, exceto o
            que precisarmos guardar por obrigação legal.
          </li>
        </ul>
      </Section>

      <Section id="ia" title="7. Assistente de IA (Bia)">
        <p>
          A Bia responde com base nos dados da sua conta e pode cometer erros.
          As respostas são informativas e não substituem a orientação de um
          contador, advogado ou outro profissional. Confira as informações
          importantes antes de tomar decisões.
        </p>
      </Section>

      <Section id="disponibilidade" title="8. Disponibilidade e suporte">
        <p>
          Trabalhamos para manter o serviço disponível o tempo todo, mas podem
          ocorrer interrupções por manutenção, falhas de terceiros ou de
          internet. Manutenções programadas serão avisadas quando possível. O
          suporte é prestado pelo e-mail{" "}
          <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
        </p>
      </Section>

      <Section id="propriedade" title="9. Propriedade intelectual">
        <p>
          O software, a marca, o layout e os conteúdos do {COMPANY.brand} são
          de propriedade do ProTrack. A assinatura dá à sua empresa uma
          licença de uso, pessoal e intransferível, enquanto estiver ativa.
        </p>
      </Section>

      <Section id="responsabilidade" title="10. Responsabilidade">
        <p>
          O ProTrack responde pelos danos que causar na prestação do serviço,
          nos termos da lei. Não respondemos por decisões de negócio tomadas
          com base no sistema, por dados lançados de forma incorreta pelos
          usuários, nem por falhas de serviços de terceiros fora do nosso
          controle. Quando a lei permitir, a responsabilidade fica limitada ao
          valor pago pela empresa nos 12 meses anteriores ao evento. Nada
          nestes Termos afasta direitos garantidos pelo Código de Defesa do
          Consumidor quando ele for aplicável.
        </p>
      </Section>

      <Section id="alteracoes" title="11. Alterações destes Termos">
        <p>
          Mudanças relevantes serão avisadas por e-mail ou no sistema com pelo
          menos 30 dias de antecedência. Se não concordar, você pode cancelar
          a assinatura antes de elas entrarem em vigor.
        </p>
      </Section>

      <Section id="foro" title="12. Lei aplicável e foro">
        <p>
          Estes Termos seguem as leis brasileiras. Fica eleito o foro da
          comarca de São Sebastião do Paraíso/MG, salvo quando a lei garantir ao
          contratante o foro do próprio domicílio.
        </p>
      </Section>

      <Section id="contato" title="13. Contato">
        <p>
          Dúvidas: <a href={`mailto:${COMPANY.contactEmail}`}>{COMPANY.contactEmail}</a>.
          Endereço: {COMPANY.address}.
        </p>
      </Section>
    </LegalPage>
  );
}

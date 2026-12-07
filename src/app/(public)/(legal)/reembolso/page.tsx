import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { COMPANY, LEGAL_VERSIONS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Cancelamento e reembolso",
  description:
    "Como cancelar a assinatura do ProTrack Gerencial, direito de arrependimento de 7 dias e regras de reembolso.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Cancelamento e reembolso"
      version={LEGAL_VERSIONS.refund}
      intro={
        <p>
          Sem fidelidade e sem multa: você pode cancelar quando quiser. Esta
          página explica o que acontece com o acesso e quando há reembolso.
        </p>
      }
    >
      <Section id="como-cancelar" title="1. Como cancelar">
        <ul>
          <li>
            Pelo sistema, em <em>Configurações › Assinatura › Cancelar
            assinatura</em>; ou
          </li>
          <li>
            Pelo e-mail{" "}
            <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>,
            informando o CNPJ da empresa.
          </li>
        </ul>
        <p>
          A renovação automática para no mesmo momento e o acesso continua até
          o fim do período já pago.
        </p>
      </Section>

      <Section id="teste-gratis" title="2. Teste grátis">
        <p>
          Durante o teste grátis nada é cobrado. Se cancelar antes do fim do
          teste, não haverá cobrança. A data da primeira cobrança é mostrada
          no cadastro e em <em>Configurações › Assinatura</em>.
        </p>
      </Section>

      <Section id="arrependimento" title="3. Direito de arrependimento (7 dias)">
        <p>
          Você pode desistir da contratação em até <strong>7 dias</strong>{" "}
          contados da primeira cobrança e receber de volta{" "}
          <strong>100% do valor pago</strong>, sem precisar explicar o motivo
          (Código de Defesa do Consumidor, art. 49). Basta cancelar e pedir o
          reembolso pelo e-mail de suporte dentro desse prazo.
        </p>
      </Section>

      <Section id="depois" title="4. Depois dos 7 dias">
        <ul>
          <li>
            <strong>Plano mensal:</strong> o cancelamento vale para as próximas
            cobranças. O mês em andamento não é reembolsado, e o acesso
            continua até o fim dele.
          </li>
          <li>
            <strong>Plano anual:</strong> você pode cancelar a qualquer
            momento e recebe de volta a diferença entre o valor pago e os
            meses já usados, calculados pelo preço do plano mensal
            equivalente (iniciado um mês, ele conta como usado). Se esse
            cálculo não deixar saldo, não há valor a devolver. Exemplo: plano
            anual de R$ 600 e mensal de R$ 60; cancelando no 4º mês, você
            recebe R$ 600 − 4 × R$ 60 = R$ 360.
          </li>
          <li>
            <strong>Uso já consumido</strong> (como mensagens de WhatsApp
            acima da franquia) não é reembolsável, exceto em caso de erro na
            cobrança.
          </li>
        </ul>
      </Section>

      <Section id="cobranca-indevida" title="5. Cobrança indevida ou em duplicidade">
        <p>
          Se houver erro nosso na cobrança, devolvemos o valor integral,
          independentemente do prazo. Fale com o suporte e informe a data e o
          valor.
        </p>
      </Section>

      <Section id="como-devolvemos" title="6. Como e quando o dinheiro volta">
        <p>
          O reembolso é feito por estorno no mesmo cartão usado no pagamento.
          Solicitamos o estorno em até 5 dias úteis após a aprovação do
          pedido. O valor aparece na fatura conforme o prazo da operadora do
          cartão (em geral, em até duas faturas).
        </p>
      </Section>

      <Section id="dados" title="7. E os meus dados?">
        <p>
          Cancelar a assinatura não apaga os seus dados: se voltar, tudo
          continua de onde parou. Para encerrar a conta de vez, peça pelo
          e-mail{" "}
          <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
          Depois do encerramento, você tem 90 dias para exportar os seus
          dados; passado esse prazo, os dados pessoais são anonimizados,
          conforme os <Link href="/termos">Termos de uso</Link> e a{" "}
          <Link href="/privacidade">Política de privacidade</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}

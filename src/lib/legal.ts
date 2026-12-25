// Check these three values, and update the text whenever the app starts handling data differently.
export const OWNER = "Khalid Hasan";
export const CONTACT = "rabbykhalidhasan@gmail.com";
export const UPDATED = { en: "25 December 2026", pt: "25 de dezembro de 2026" };

export const legal = {
  en: {
    privacy: { title: "Privacy policy", sections: [
      ["Who is responsible", "Khalid Hasan runs QR Vehicle and is the controller of your personal data. Write to the email above about anything on this page."],
      ["What we collect", "Account: your email, your password (stored only as a hash) and, if you add it, your phone number.", "Vehicles: type, nickname, make, model, colour and, optionally, registration.", "Messages: what owners and visitors write. Visitors need no account. If a visitor asks for a call, their phone number is used for that request.", "Technical: your internet address, random browser identifiers and, if you turn on alerts, your browser’s push address."],
      ["Why, and on what legal basis", "To provide the service you asked for (performance of a contract). To prevent spam, abuse and fraud (our legitimate interest). To pass a visitor’s phone number on for a call (consent)."],
      ["What others see", "Visitors never see the owner’s name, email or phone number. They may see vehicle details that the owner allows. Administrators can see account and vehicle details, and the messages of a reported conversation."],
      ["Service providers", "Vercel (hosting), Neon (database), Brevo (email), Twilio (calls, when enabled) and your browser’s push service. Some may process data outside the European Economic Area, under safeguards such as standard contractual clauses."],
      ["How long we keep it", "Account and vehicles: until you delete them. Read conversations: deleted about 1 hour after the last activity. Unread ones stay until read, and reported ones until the report is resolved.", "Internet address fingerprints on conversations and blocks: about 1 day. Rate limit records and expired sign-in data are removed regularly. A call request sent by text includes the phone number and follows the conversation rules."],
      ["Cookies", "Only what the service needs: sign-in (7 days), pending email confirmation (1 hour), language (1 year), a random visitor identifier (1 year) and a link to your chat (30 days). We use no advertising or analytics cookies."],
      ["Your rights", "You can ask to access, correct, delete, restrict or receive a copy of your data, object to processing based on legitimate interest, and withdraw consent. You can delete your account on the Account page. You can also complain to the Portuguese data protection authority, CNPD (cnpd.pt)."],
    ] },
    terms: { title: "Terms of use", sections: [
      ["The service", "QR Vehicle lets people contact a vehicle’s owner through a QR sticker without seeing the owner’s contact details. By using it you accept these terms."],
      ["Your account", "You must be at least 18, give a working email, keep your password safe and register only vehicles you own or are allowed to manage."],
      ["Acceptable use", "Do not harass, threaten, spam, impersonate anyone, share unlawful content, or try to get around limits or security."],
      ["Not for emergencies", "Messages, alerts and calls can be delayed or fail. In an emergency, call 112."],
      ["Suspension and closing", "We may switch off a QR code or suspend an account that breaks these terms. You can delete your account at any time."],
      ["Responsibility", "We work to keep the service available but cannot promise it will never stop or fail. To the extent the law allows, we are not liable for indirect losses or for what users write. Nothing here limits your rights as a consumer."],
      ["Law and changes", "Portuguese law applies. If we change these terms, we will update the date above."],
    ] },
  },
  pt: {
    privacy: { title: "Política de privacidade", sections: [
      ["Responsável", "Khalid Hasan gere o QR Vehicle e é o responsável pelo tratamento dos seus dados pessoais. Para qualquer questão, escreva para o email acima."],
      ["Que dados recolhemos", "Conta: email, palavra-passe (guardada apenas como hash) e, se o adicionar, número de telefone.", "Veículos: tipo, nome, marca, modelo, cor e, opcionalmente, matrícula.", "Mensagens: o que donos e visitantes escrevem. Os visitantes não precisam de conta. Se um visitante pedir uma chamada, o número dele é usado para esse pedido.", "Dados técnicos: endereço de internet, identificadores aleatórios do navegador e, se ativar alertas, o endereço de notificações do navegador."],
      ["Finalidades e fundamentos", "Prestar o serviço pedido (execução de um contrato). Prevenir spam, abusos e fraude (interesse legítimo). Encaminhar o número de um visitante para uma chamada (consentimento)."],
      ["O que os outros veem", "Os visitantes nunca veem o nome, o email ou o telefone do dono. Podem ver os dados do veículo que o dono permitir. Os administradores veem dados de contas e veículos e as mensagens de conversas denunciadas."],
      ["Prestadores de serviços", "Vercel (alojamento), Neon (base de dados), Brevo (email), Twilio (chamadas, quando ativas) e o serviço de notificações do navegador. Alguns podem tratar dados fora do Espaço Económico Europeu, com garantias como as cláusulas contratuais-tipo."],
      ["Prazos de conservação", "Conta e veículos: até os eliminar. Conversas lidas: apagadas cerca de 1 hora após a última atividade. As não lidas ficam até serem lidas, e as denunciadas até a denúncia ser resolvida.", "Impressões do endereço de internet em conversas e bloqueios: cerca de 1 dia. Registos de limites e dados de sessão expirados são removidos regularmente. Um pedido de chamada por texto inclui o número e segue as regras das conversas."],
      ["Cookies", "Apenas os necessários: sessão (7 dias), confirmação de email pendente (1 hora), idioma (1 ano), identificador aleatório de visitante (1 ano) e ligação à sua conversa (30 dias). Não usamos cookies de publicidade nem de análise."],
      ["Os seus direitos", "Pode pedir o acesso, retificação, apagamento, limitação ou uma cópia dos seus dados, opor-se ao tratamento baseado em interesse legítimo e retirar o consentimento. Pode eliminar a conta na página Conta. Pode também reclamar junto da CNPD (cnpd.pt)."],
    ] },
    terms: { title: "Termos de utilização", sections: [
      ["O serviço", "O QR Vehicle permite contactar o dono de um veículo através de um autocolante QR, sem ver os contactos dele. Ao usar o serviço, aceita estes termos."],
      ["A sua conta", "Tem de ter pelo menos 18 anos, indicar um email válido, proteger a palavra-passe e registar apenas veículos seus ou que esteja autorizado a gerir."],
      ["Utilização aceitável", "Não assedie, ameace, envie spam, se faça passar por outra pessoa, partilhe conteúdo ilegal nem tente contornar limites ou a segurança."],
      ["Não serve para emergências", "Mensagens, alertas e chamadas podem atrasar-se ou falhar. Numa emergência, ligue 112."],
      ["Suspensão e encerramento", "Podemos desativar um código QR ou suspender uma conta que viole estes termos. Pode eliminar a sua conta a qualquer momento."],
      ["Responsabilidade", "Procuramos manter o serviço disponível, mas não garantimos que nunca pare ou falhe. Na medida permitida por lei, não respondemos por danos indiretos nem pelo que os utilizadores escrevem. Nada aqui limita os seus direitos como consumidor."],
      ["Lei e alterações", "Aplica-se a lei portuguesa. Se alterarmos estes termos, atualizamos a data acima."],
    ] },
  },
};

# Mapeamento — transferência internacional (WhatsApp / Meta)

**Operador:** Meta Platforms, Inc.  
**Serviço:** WhatsApp Cloud API  
**País principal do controlador contratual:** Estados Unidos (ver documentação e termos vigentes da Meta)

## Categorias transferidas

- Identificadores de telefone e wa_id
- Nome de exibição do perfil WhatsApp
- Conteúdo e anexos de mensagens
- Metadados (status de entrega, IDs de mensagem)

## Mecanismo jurídico

- Aceite dos [Termos do WhatsApp Business](https://www.whatsapp.com/legal/business-terms) e políticas da Meta ao configurar o número na Cloud API.
- Cláusulas contratuais e programas de proteção de dados da Meta aplicáveis à integração Business.

## Medidas complementares (BCL)

- Minimizar conteúdo enviado em testes.
- Não replicar payloads em canais não seguros.
- Aplicar prazo de retenção DOC-09 na base `whatsapp_webhook_events`.

**Revisão:** após mudanças regulatórias da ANPD ou dos termos Meta.
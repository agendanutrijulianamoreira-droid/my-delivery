# Delivery do Restaurante

Sistema completo de delivery para restaurantes: vitrine do cliente com cadastro
simples, carrinho, pagamento e acompanhamento de pedido ao vivo, além de um
painel administrativo para o dono da loja gerenciar produtos, pedidos,
entregas e relatórios financeiros.

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse:

- Loja do cliente: http://localhost:3000
- Painel do restaurante: http://localhost:3000/admin/login
  - Login de demonstração: `dono@restaurante.com` / `trocar123`

Os dados ficam salvos em `data/db.json` (criado automaticamente na primeira
execução). Para reiniciar com os dados de demonstração, apague esse arquivo.

## O que já funciona

**Loja do cliente**
- Cadastro simples (nome, telefone, endereço) exibido junto com o cardápio e ofertas
- Vitrine de produtos por categoria, com destaque de ofertas/promoções
- Carrinho e checkout com escolha da forma de pagamento (Pix, cartão ou dinheiro na entrega)
- Acompanhamento de pedido em tempo real (status atualiza automaticamente)

**Painel do restaurante**
- Loja aberta/fechada com um botão
- Notificação sonora e visual quando chega um novo pedido pago
- Cadastro de produtos por código de barras (câmera ou leitor físico USB/Bluetooth),
  manualmente, por importação de CSV em lote, ou ditando por voz
- Gestão de pedidos: marcar como recebido, escolher o tipo de entrega, avançar
  status (preparando → saiu para entrega → entregue)
- Impressão de voucher do pedido + comprovante de pagamento (formato compatível
  com impressora térmica de cupom)
- Relatórios financeiros com gráficos (faturamento por dia, por forma de
  pagamento, por tipo de entrega, produtos mais vendidos)

## Sobre as integrações externas (importante)

Para permitir testar o sistema de ponta a ponta sem precisar de contas em
serviços de terceiros, as seguintes partes estão **simuladas**:

| Integração | Onde está | Como está hoje | Como conectar de verdade |
|---|---|---|---|
| Pagamento (Pix/cartão) | `src/lib/integrations/payment.ts` | Aprova o pagamento sozinho após alguns segundos | Implemente a mesma interface `PaymentGateway` chamando a API do Mercado Pago/PagSeguro/Stripe e troque `activeGateway` |
| Entrega (Uber/iFood) | `src/lib/integrations/delivery.ts` | Retorna opções e prazos fixos | Troque `getDeliveryOptions`/`buildTrackingUrl` pelas chamadas reais das APIs Uber Direct / iFood Entregas |
| Mapa | `src/lib/integrations/maps.ts` | Abre o endereço no Google Maps (sem precisar de chave de API) | Já funciona de verdade; para mapa incorporado na página, use a Google Maps Embed API com uma chave própria |

Todo o restante (cadastro, produtos, pedidos, relatórios) já é real e persistente.

## Banco de dados

Os dados são persistidos em um arquivo JSON (`data/db.json`) por
`src/lib/data/db.ts`. Essa abordagem foi escolhida para este MVP rodar sem
precisar configurar um banco externo. Para produção com mais de uma loja ou
maior volume de pedidos, troque esse módulo por um banco real (Postgres,
Supabase, etc.), mantendo as mesmas funções exportadas em
`src/lib/data/repo.ts` — o restante do app não precisa mudar.

⚠️ Se for publicar em uma plataforma serverless (como a Vercel), o sistema de
arquivos não é persistente entre deploys/instâncias. Nesse caso, troque o
armazenamento por um banco de dados real antes de ir para produção.

# Delivery do Restaurante

Plataforma multi-loja de delivery: qualquer restaurante pode se cadastrar e
ganhar sua própria vitrine (cadastro simples, carrinho, pagamento e
acompanhamento de pedido ao vivo) e painel administrativo (produtos, pedidos,
entregas e relatórios financeiros) — tudo isolado por loja na mesma
instalação.

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse:

- Página inicial da plataforma: http://localhost:3000 (cadastrar loja nova / entrar)
- Lojas de demonstração (dados de exemplo já cadastrados):
  - http://localhost:3000/sabor-da-casa
  - http://localhost:3000/pizzaria-bella
- Painel do restaurante: http://localhost:3000/admin/login
  - `dono@restaurante.com` / `trocar123` (Sabor da Casa)
  - `dono@pizzaria.com` / `trocar123` (Pizzaria Bella)
- Cadastrar uma nova loja: http://localhost:3000/cadastrar-loja

Os dados ficam salvos em `data/db.json` (criado automaticamente na primeira
execução). Para reiniciar com os dados de demonstração, apague esse arquivo.

## Multi-tenant (várias lojas na mesma instalação)

Cada loja tem um `slug` único (endereço da vitrine, ex: `/sabor-da-casa`) e
todo o resto — produtos, clientes, pedidos, login do admin — é isolado por
`storeId`. Isso é reforçado em duas camadas:

1. Toda função de acesso a dados em `src/lib/data/repo.ts` recebe o
   `storeId` e filtra por ele (ex: `listProducts(storeId, ...)`).
2. Toda rota de admin em `src/app/api/**` obtém o `storeId` da sessão do
   admin logado (`requireAdmin()`), nunca do que o cliente envia — então um
   admin de uma loja não consegue ler nem alterar dados de outra loja, nem
   manipulando a requisição manualmente.

Uma nova loja é criada via `POST /api/stores` (usado pela página
`/cadastrar-loja`), que cria a loja e o primeiro admin no mesmo passo e já
inicia a sessão.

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

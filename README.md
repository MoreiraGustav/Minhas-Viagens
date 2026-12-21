# Minhas Viagens

Projeto de mapa onde mostro lugares que gostaria de visitar, apresentando uma pequena descrição e imagens, ao clicar no lugar marcado no mapa.

## Funcionalidades

- Mapa Interativo.
- Pages Detalhadas.
- Layout Responsivo.
- Painel administrativo (`/admin`) com login para criar, editar, publicar e excluir locais e páginas.

## Painel administrativo

O painel fica em `/admin` e grava direto no Hygraph. Para ativá-lo:

1. Copie `.env.example` para `.env.local`.
2. No Hygraph, crie um **Permanent Auth Token** com permissão de leitura, criação,
   edição, exclusão, publicação e despublicação para `Place`, `Page` e `Asset`
   (stages DRAFT e PUBLISHED) e coloque em `GRAPHQL_MUTATION_TOKEN`.
3. Gere a senha e o segredo da sessão:

   ```bash
   node scripts/hash-password.js "uma-senha-forte"
   ```

   Cole `ADMIN_PASSWORD_HASH` e `AUTH_SECRET` no `.env.local` e defina `ADMIN_EMAIL`.
4. Rode `npm run dev` e acesse `http://localhost:3000/admin`.

Na Vercel, configure as mesmas variáveis em *Settings → Environment Variables*.

No painel dá para:

- marcar a localização clicando no mapa, arrastando o marcador ou buscando pelo nome;
- enviar várias imagens (a primeira é a capa), reordenar e remover;
- escrever a descrição com formatação simples (títulos, listas, negrito, itálico, links) e pré-visualizar;
- salvar como rascunho, publicar ou tirar do site. Ao publicar, as páginas do site são regeneradas na hora.

## Tecnologias Utilizadas

- [Next.js](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Leaflet](https://leafletjs.com/) (Biblioteca de Mapas)
- [Styled Components](https://styled-components.com/) (Estilização)

  ## Capturas de Tela
  
  ![Captura de Tela do Mapa](/public/ScreenMapa.jpeg)
  ![Captura de Tela da Page](/public/ScreenPage.jpeg)

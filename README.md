# Portfólio: Luan Vieira

Site pessoal feito à mão em HTML, CSS e JavaScript, sem framework, com tema de supervisório industrial (IHM):
sequência de inicialização, painel P&ID animado em canvas, alarme ativo, projetos como "unidades" com
mini gráficos ao vivo e filtros por área (Backend, Dados, Web).

## Estrutura

```
index.html    conteúdo da página
style.css     estilos (tema "supervisório industrial")
script.js     animações e interações (canvas, contadores, filtros)
favicon.svg
img/          prints dos projetos (1280 px, WebP)
```

## Colocar os links dos projetos

Em `index.html`, cada projeto tem dois botões:

```html
<a class="botao" href="" ...>Ver online</a>
<a class="botao botao--contorno" href="" ...>Código</a>
```

Coloque o endereço no `href`. Enquanto estiver vazio, o botão fica escondido.

## Publicar na Vercel (grátis)

1. Suba esta pasta para um repositório no GitHub (ex.: `portfolio`).
2. Entre em vercel.com com a conta do GitHub e clique em **Add New → Project**.
3. Escolha o repositório e clique em **Deploy**. Não precisa configurar nada: é um site estático.
4. Cada `git push` atualiza o site sozinho.

Alternativa: GitHub Pages (Settings → Pages → Deploy from branch → `main`).

## Ver no computador

Abra o `index.html` no navegador, ou rode `npx serve .` na pasta.

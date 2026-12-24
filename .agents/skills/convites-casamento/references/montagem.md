# Montar e publicar

Faça só depois de imagens e abertura aprovadas. Uma etapa por vez, nesta ordem.

## 1. Arquivos
`src/assets/convites/<id>/` deve ter `abertura.mp4`, `abertura-inicio.jpg`, `abertura-fim.jpg` e `pecas/*.webp`.
Vídeo até uns 3 MB. Os originais ficam em `modelos/<id>/originais/`, que não vai para o GitHub: guarde uma cópia.

## 2. Modelo, em `src/content/templates.ts`
Copie o formato de `laco-cetim`:
1. `import` de cada arquivo no topo, com prefixo do modelo.
2. Cores novas em `themes`, com a chave igual ao tema: `paper`, `ink`, `accent`, `soft` e `backdrop`
   (`papel`, `tinta`, `destaque`, `faixa` da ficha e um tom pouco mais escuro que o papel).
   Todo tema precisa de nome em `palette` (`src/i18n/app/*.ts`) e de descrição em `palettes` (`src/i18n/site/*.ts`), nos **seis** idiomas.
   Os temas aparecem no editor de todos os convites: use nome de papel, não do modelo.
3. O objeto do modelo, logo depois de `laco-cetim`: `category: 'casamento'`, `ready: true`, `styles`, `ornament`, `frame`,
   `title`, `description` e `sample` nos seis idiomas (pt-BR, pt-PT, es, en, it, fr), com nomes e lugares inventados.
4. `art.opening` com `frame: { width: 720, height: 1280, fps: 24 }`, `label` e `zoom` medidos; `art.pieces` com o campo de cada peça.
   Deixe fora o que não foi gerado.

O cartão do modelo, a página de detalhes e a criação passam a mostrá-lo sozinhos.

## 3. Miniatura
Precisa de um `capa.webp` provisório para o site compilar: use uma cópia de qualquer peça.
```bash
npm run build && npm run preview
node scripts/capa-modelo.mjs http://localhost:4173/ casamento <id> capa.png
python3 -c "from PIL import Image; Image.open('capa.png').convert('RGB').crop((0, 0, 434, 956)).resize((438, 956)).save('src/assets/convites/<id>/capa.webp', quality=84)"
```
Apague `capa.png` e compile de novo.

## 4. Conferir
- `npm run lint` e `npm run build` sem erro novo.
- `npm run test:e2e`. O segundo modelo de casamento derruba três testes que contam com um só: "fontes e cores por tipo de texto"
  (`estilo-e-musica.spec.ts`), "página inicial curta" e "só o Laço de Cetim pode ser escolhido" (`pagina-inicial.spec.ts`). Atualize-os
  para os dois modelos, mantendo o que cada um confere; não apague nem pule teste. Qualquer outra falha é problema do modelo.
- Em `#/convites/casamento/<id>`: abertura inteira, nomes presos ao cartão, passagem para a capa sem pulo, todas as seções.
- Nomes curtos ("Ana & Leo") e longos ("Maria Fernanda & Luiz Guilherme"), celular e computador, "reduzir movimento".
- Os outros modelos continuam iguais.

Mostre à pessoa. **ESPERE O OK.**

## 5. GitHub
```bash
git fetch origin main
git switch -c convite/<id> origin/main   # se ainda estiver na main, com as mudanças por gravar
git add modelos/<id> src/assets/convites/<id> src/content/templates.ts src/i18n
git status                                # nada de originais/, .env ou capa.png
git commit -m "Convite <Nome>: modelo de casamento com abertura"
git push -u origin convite/<id>
```
Abra o pull request com o que entrou, como testar e as fotos do convite. Espere os testes do GitHub ficarem verdes.

**Não junte na `main` por conta própria: juntar publica o site.** Peça o ok, diga que vai ao ar na hora e só então junte.
Não use `--force` e não mexa em ramos de outros trabalhos.

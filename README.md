# Saquarema 3D

A praia de Itaúna, em Saquarema (RJ, Brasil), em 3D e pronta para jogos: praia, morro e igreja, lajes, casas, árvores e a posição das duas ondas, a esquerda do Point e a direita da Barrinha.

**[Passear pela praia no navegador](https://carl0sfelipe.github.io/saquarema-3d/)**. O jogo de surf Saqua, feito em cima deste mapa, está em construção.

![Igreja de Nossa Senhora de Nazaré e a praia de Itaúna](ver/igreja.jpg)

## Piloto local do canal

O botão **Canal** abre a vista das pontes. Para localizar uma casa, clique em **Marcar um lugar** e toque no telhado ou informe a latitude e a longitude com ponto decimal. A busca é local. A posição aparece no link compartilhável. Confira o ponto antes de enviar.

A lagoa e o mar são desenhados pelo navegador. O GLB contém o terreno recortado, as pontes e os imóveis. A margem detalhada está limitada ao piloto. [Dados, testes, custo e limitações](PILOTO.md).

## Usar

| Arquivo | Para quê |
|---|---|
| `modelo/saquarema.glb` | Unity (com o pacote glTFast), Godot, Unreal, Blender, three.js. Tem cor em cada vértice |
| `modelo/saquarema-obj.zip` | O mesmo em OBJ, para qualquer programa. Uma cor média por peça |
| `modelo/campeonato.glb` | Dia de campeonato: palanque, telão, arquibancada, tendas, bandeiras e roda-gigante. Montagem inventada, separada do resto |
| `modelo/pontos.json` | Posição de árvores, guarda-sóis, pessoas, público do campeonato e início das ondas |

Uma unidade é um metro. No GLB, x aponta para o leste, y para cima e z para o sul. A origem fica no Point: latitude -22.9390, longitude -42.4785. O mar está em y = 0 e não vem no modelo. O Unity inverte um eixo ao importar: confira se a igreja ficou a oeste do Point.

A cor do GLB fica nos vértices. No Unity e na Godot, use um material que leia a cor do vértice; sem isso o modelo aparece branco.

## O que é real e o que é estimado

| Parte | Origem | Situação |
|---|---|---|
| Linha da praia, contorno das lajes, ruas e mata | OpenStreetMap | medido |
| Planta da igreja | OpenStreetMap | medido |
| Fachada, torre, escadaria e cemitério | olhando fotos | estimado a olho |
| Relevo do morro | Copernicus GLO-30, 30 m por ponto | medido, grosseiro |
| Contorno da água e eixos das pontes | OpenStreetMap | mapeados |
| Posição e planta das casas | Overture Maps | contornos no piloto, retângulos aproximados no restante |
| Alturas no piloto | Google Research Open Buildings Temporal V1 ou regra de área | estimadas |
| Água, tabuleiros, pilares e fachadas | aproximações visuais | ilustrativos |
| Casas fora do piloto | sorteio com base em vídeo da praia | estimado |
| Guarita, barcos, altura das lajes | vídeo da praia | estimado a olho |
| Árvores, pessoas, guarda-sóis, carros, postes, quiosques e campeonato | espalhados nas áreas certas | inventado |
| Fundo do mar | não existe | falta |

Não use para navegação, obra ou segurança.

## Refazer

Com Bash, Git, Python 3, uv, Node, npm, curl e Chrome local, na raiz do repositório, execute `./piloto.sh`. O script usa o histórico Git para recuperar a versão anterior. As fotos e os testes ficam em `../saquarema-3d-copias/piloto-canal/`. Para abrir o mapa depois, execute `python3 -m http.server 8872 --bind 127.0.0.1` e visite [o servidor local](http://127.0.0.1:8872/).

O comando parte dos arquivos versionados de `fontes/`, incluindo `saqua.b64`, e busca o DEM se necessário. Para refazer também a extração das alturas, use `ATUALIZAR_ALTURAS=1 ./piloto.sh`. Para regenerar o intermediário legado a partir dos mapas depois de baixar o relevo, execute `uv run --with numpy --with rasterio --with shapely --with scipy --with matplotlib python assar.py` antes de rodar o piloto.

## Sua casa em detalhe

A posição das casas vem de mapas abertos, sujeitos a erros, e a aparência é estimada. Se você precisa de um imóvel, pousada ou evento fiel ao real, [abra um pedido](https://github.com/carl0sfelipe/saquarema-3d/issues/new?title=Quero%20minha%20casa%20em%203D). É um serviço à parte.

## Ajudar

Quem conhece a praia pode abrir uma issue com foto e o que está errado. O que mais falta: altura das casas, forma das lajes e o fundo do mar.

## Marcar um lugar

Na página, toque em **Marcar um lugar** e escolha uma casa. Ela mostra a distância até o mar, faz o voo de chegada e dá um link para mandar a alguém (`#lugar=x,z`, em metros do mapa).

## Licença

- **Código** (arquivos `.py`, `.js`, `.mjs` e `index.html`): MIT. A pasta `vendor/` traz o three.js (MIT) e a fonte Archivo (OFL).
- **Mapa e modelos** (`fontes/`, `modelo/`): [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Pode usar em jogo, inclusive pago. Mostre o crédito abaixo e, se publicar uma versão melhorada do mapa, publique com a mesma licença.

Crédito para colocar no seu jogo:

> Saquarema 3D, de Carlos Felipe. © OpenStreetMap contributors, Overture Maps Foundation, Google Research Open Buildings Temporal V1 (ODbL 1.0). Produzido com Copernicus WorldDEM-30 © DLR e.V. 2010-2014 e © Airbus Defence and Space GmbH 2014-2018, fornecido no âmbito do COPERNICUS pela União Europeia e pela ESA; todos os direitos reservados.

## Voar de drone

Em https://saqua.surf/#drone. Comandos no Modo 2, o padrão da DJI: a alavanca esquerda sobe, desce e gira; a direita anda. No teclado: W A S D, setas, Q e E para a câmera. Sem ligação com a DJI. O código está em `drone.js`; os testes, em `ver/drone-teste.mjs` e `ver/drone-dedos.mjs`.

Para mostrar uma casa: `https://saqua.surf/#drone=x,z`, com os mesmos números do link de **Marcar um lugar**. O drone já abre parado no ar, olhando para a casa, no lado em que nada tapa a vista. "Voltar para casa" traz de volta a essa vista. O botão **Copiar link do drone** monta o endereço. Para escolher a vista, junte posição, giro e inclinação: `#drone=x,z,X,Y,Z,giro,inclina` (metros e graus, giro 0 no norte e positivo para leste). Teste sem Chrome e sem placa de vídeo: `cd ver/sem-chrome && npm install && xvfb-run -a node drone-casa.mjs`.

## English

Itaúna beach in Saquarema, Brazil, as a game-ready 3D map: coastline, headland with the church, reefs, buildings and tree positions. Metres, y up, x east, z south, sea level at y = 0. Colours are stored per vertex. Coastline and building footprints are measured; building heights and small props are estimated; there is no seabed. Code is MIT, map data and models are ODbL 1.0; please keep the credit line above.

## Bairro ao norte

`bairro.js` levanta, no navegador, 693 casas e 26 trechos de rua ao norte do modelo principal, no lado leste do mapa. As plantas vêm de `fontes/predios.geojson` e as ruas de `fontes/ruas.json`; altura, cor, telhado, janelas e árvores são estimados. Para refazer `modelo/bairro.json`: `xvfb-run -a node ver/sem-chrome/bairro.mjs`. Se existir `modelo/detalhe.json` no servidor, os lotes descritos nele trocam as casas estimadas. Esse arquivo fica fora do repositório; sem ele o mapa segue normal.

`marcas.js` mostra lugares marcados: um botão em cima da casa abre uma ficha com texto, voo de drone e contato. A lista vem de `modelo/marcas.json`, que fica só no servidor; sem ela nada aparece. Cada lugar escolhe `ponto` ou `regiao`; em `regiao` a lista já deve trazer um centro deslocado, porque o arquivo é público no site. `?casa=id` abre o drone já olhando para o lugar. Teste, com lugares inventados: `cd ver/sem-chrome && xvfb-run -a node marcas.mjs`.

## Foto no mapa

No drone de uma casa, **Mandar foto** abre uma foto do aparelho por cima do mapa. A página tenta achar de onde ela foi tirada: usa posição, direção e lente gravadas no arquivo, quando existem, e compara telhado, parede, água, céu e contornos com o modelo. Voar antes até perto do lugar da foto ajuda muito. Se não encaixar, a pessoa puxa cantos da casa até o lugar deles na foto. **É aqui** cria um link `#foto=x,z,X,Y,Z,giro,inclina,rolo,lente,proporção` e abre o compartilhar do aparelho. A foto não é enviada ao site.

Para medir o modelo contra as fotos: `xvfb-run -a node ver/sem-chrome/compara.mjs SAIDA foto.jpg "#foto=..."`. Sai uma pasta com `ours/`, `bar/` e `findings.jsonl`, no formato do `vision-gauntlet-loop.py`, e `lado/` com foto, modelo e diferença. A pasta de saída tem fotos e precisa ficar fora do repositório.

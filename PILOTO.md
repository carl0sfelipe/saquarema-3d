# Saquarema 3D • Canal e pontes

## 1. Decisão

Para mostrar um imóvel, a primeira compra que eu evitaria é a de modelos de casas. Dez fachadas genéricas podem esconder a casa que o visitante quer localizar. No piloto, o gerador preserva cada planta disponível, inclusive os recuos, e desenha as aberturas das fachadas no navegador. Há duas pontes, água calma, raso, sombra de contato e reflexo. O detalhe urbano termina no canal. O restante da Lagoa de Fora aparece como fundo para a água continuar até a margem oposta.

O piloto acrescentou **0,261 MB** à carga inicial completa. Na câmera de 60 m, a redução foi de **59% dos triângulos** na passagem principal. A cópia offline tem cerca de **3,36 MB** e abre direto no navegador. A área detalhada ainda cabe no primeiro carregamento. A divisão de arquivos por distância fica para a expansão, se aprovada.

## 2. Retorno e limite da entrega

Com todas as etapas locais a US$ 0, dividir pelo preço não define uma ordem. Dentro do piloto, usei ganho estimado por hora de máquina como desempate, respeitando dependências. Os tempos e MB atribuídos a cada parte são estimativas de ordem de grandeza. A medição confiável é a do conjunto. MB decimais e tempo decorrido, sem cobrar a máquina já disponível.

| Etapa | Ganho visual de 0 a 10 | US$ novos | Horas de máquina | Variação em MB | Risco |
|---|---:|---:|---:|---:|---|
| Distinguir canal, barra e oceano, controlar brilho e raso | 10 | 0 | ~0,001 | +0,08 | médio na barra |
| Eixos, tabuleiros e reflexo das duas pontes | 9 | 0 | ~0,001 | +0,06 | médio nas dimensões |
| Plantas, alturas e sombra de contato | 9 | 0 | ~0,002 | +0,19 de máscara, parte do GLB substituída | médio |
| Terreno contínuo, margem, vegetação e redução de detalhe distante | 8 | 0 | ~0,003 | saldo restante ~−0,07 | médio |
| **Parar aqui para aprovação** | **piloto** | **0** | **0,0061 de geração** | **+0,261 no total** | falta celular físico |
| Depois do sim, ampliar a cidade em setores | 7 | 0 previsto | 0,1 a 0,5 | 0,3 a 1,5 por setor sob demanda | alto na cobertura das plantas |
| Depois do sim, lagoas de fundo e horizonte | 3 | 0 previsto | 0,05 a 0,2 | 0,1 a 0,4 | baixo |
| Dez a vinte peças geradas, sem repetir tentativas | 2 | 2,30 a 7,00 | 0,3 a 2 locais estimadas para reduzir as malhas | 0,2 a 2 após redução | alto na fidelidade e nos direitos |

Na [fal, TRELLIS](https://fal.ai/models/fal-ai/trellis) custa US$ 0,02. [TRELLIS.2](https://fal.ai/models/fal-ai/trellis-2/api) aparece a US$ 0,25, 0,30 ou 0,35, conforme a resolução, com uso comercial indicado. O [código da Microsoft](https://github.com/microsoft/TRELLIS.2/blob/main/LICENSE) é MIT. A licença do código por si só não libera entradas, dependências e resultados de qualquer provedor. [Hunyuan 3D v3.1 Rapid no Summer](https://www.summerengine.com/blender-mcp-for-games) aparece a US$ 0,23, com recarga mínima anunciada de US$ 5. Os [termos do Summer](https://www.summerengine.com/terms) atribuem a titularidade das criações ao usuário. A [fal](https://fal.ai/hunyuan-3d) informa US$ 0,30 para Rapid e permite uso comercial. Não validei autorização para relicenciar sob ODbL qualquer resultado dessas APIs. Nenhuma foi chamada.

## 3. O que está no piloto

As oito imagens em `comparar.html` são renders WebGL da versão anterior e desta, com câmera fixa, mesma lente, hora da simulação e resolução de 1440 × 810. O controle permite ver cada imagem inteira ou arrastar o corte. As coordenadas exatas ficam em `ver/piloto.mjs`. A altura é y sobre o nível do mar. A vista do morro usa y = 31 m.

| Vista | Antes | Depois | Depois no modo leve |
|---|---:|---:|---:|
| 10 m | 1.979.784 | 761.343 | 687.743 |
| 60 m | 1.979.888 | 808.159 | 734.559 |
| 120 m | 1.942.462 | 708.509 | 634.909 |
| Morro | 1.949.076 | 748.975 | 675.375 |

São contagens da passagem principal do renderizador. O mapa de sombras, o sensor e o reflexo têm custos extras. Na vista de 60 m, as chamadas de desenho da passagem principal subiram de 26 para 85 ao dividir as instâncias em setores. O reflexo usa apenas igreja, casas do canal e pontes, com atualização limitada a cerca de 8 Hz no modo leve e 15 Hz no normal. A água é animada a cada quadro. Não medi 30 fps em um telefone.

### Medido e conferido em mapas

- O recorte urbano usa x de −1940 a −1050 e z de −965 a −310 m. Abrange o canal e mais de 500 m de margem. Os limites do drone foram de x mínimo −2300 a −2650 e z mínimo −1150 a −1600 m. A máscara tem 1920 × 1440 pixels a 4 m por pixel. A linha d'água é geométrica. O vermelho mantém a distância ao oceano para a função de marcar, o verde controla a mistura e o azul colore o raso.
- A [relação 2319758](https://www.openstreetmap.org/relation/2319758) confere nos 236 pontos externos e nos sete do anel da ilha com a [API OSM](https://api.openstreetmap.org/api/0.6/relation/2319758/full.json), contando os fechamentos. A consulta está em `fontes/canal.ql`. Com o fator norte-sul de 110.800 m por grau que o projeto já usa, a área é 7,04 km² e o perímetro 14,66 km. O extremo norte está em z = −3790 m. Usar 111.320 também no eixo norte-sul explica os cerca de −3808 m da estimativa original. Mantive os eixos do projeto para não deslocar as ruas.
- A barra compartilha 104,4 m com a linha costeira. Excluí esse trecho aberto do teste de margem. Em `ver/medir.py`, a cada 2 m do OSM mede-se a distância à borda da malha em y próximo de zero. No arquivo web decodificado, 958 amostras no recorte deram média de **0,044 m**, máxima de 1,67 m. Nas 7.279 amostras do contorno com a ilha, a média foi **0,050 m**, máxima de 10,78 m fora do recorte. A comparação é com a base de entrada. O erro do próprio OSM em relação ao local é desconhecido.
- A projeção dos triângulos de casas, muros e ruas teve **zero interseções** com a lagoa. A verificação adicional contra o oceano testa os vértices. O teste separa os tabuleiros. Não é uma prova de que cada rua exista ou esteja aberta hoje.
- As [pontes da Avenida Saquarema](https://www.openstreetmap.org/way/30596036) e da [Rua Coronel João Bravo](https://www.openstreetmap.org/way/51061971) têm 147,9 e 141,3 m de eixo OSM. O [inventário viário municipal, pp. 104 e 105](https://www.saquarema.rj.gov.br/wp-content/uploads/2023/03/Relatorio-4.1-Inventario-Fisico-do-Sistema-Viario.pdf#page=104) fala em cerca de 180 m na principal. Mantive os encontros do mapa e usei como referência a pista simples de mão dupla, a calçada e o guarda-corpo branco das fotos da figura 69.

### Estimado e inventado

- As 731 plantas do recorte seguem os polígonos da Overture. Cada ponto em `modelo/imoveis.json` cai no interior da planta representada. A tabela inclui o identificador e, quando disponível, uma estimativa da altura. Uma planta pode ser um anexo, uma construção demolida ou várias unidades. Não há cadastro de lotes, número de porta ou identificação de anúncios.
- **385 alturas** usam o [Open Buildings 2.5D Temporal V1](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1), sob ODbL 1.0. Confirmei presença e altura lendo as bandas 3 e 2 do [raster local de 2023](https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/00974_2023_06_30/tile_4bl7nVRe9Es.tif) por janelas. Resolução efetiva de 4 m, amostragem de 0,5 m. A mediana exige presença ≥ 0,65 em ao menos 30% da planta e 32 pixels válidos. Oito alturas desproporcionais à área foram descartadas. **346 alturas** usam 3,7 m abaixo de 135 m² ou 6,6 m a partir disso. Estas aparecem como nulas na coluna do raster.
- Fachadas, inclinação e cor das coberturas, posição das janelas, árvores, carros e postes são ilustrações. Também estimei perfil da margem, pilares, larguras, altura das pontes, sombra, reflexos e banco raso. A cor não mede profundidade. As ruas locais ainda dependem da seleção de `fontes/ruas.json`. O restante da cidade conserva as aproximações antigas.
- Conferi quadros da [vista de drone de Orlando Pereira](https://www.youtube.com/watch?v=lIy6eUCptLY) entre 3 e 24 s para a leitura da barra, das duas travessias e das manchas rasas, e do [canal junto à praia](https://www.youtube.com/watch?v=TUvHA226s74) entre 2 e 27 s para a rocha e a areia. Do [voo de Vilatur à igreja](https://www.youtube.com/watch?v=b7zwom-jwyY) só consegui o início, sem detalhe útil da ponte. Localizei também [o voo de parapente no Canal OFF](https://www.youtube.com/watch?v=fSDYxqmniwM). Não usei esses voos para medir imóveis. Nenhum vídeo, quadro, textura ou traçado de imagem externa entrou no repositório.
- O primeiro plano de areia na Barrinha ficou integrado à rampa da água. As quadras têm sombra de contato e a cor do terreno muda gradualmente. Não identifiquei buracos ou costuras abertas nas quatro vistas. Permanecem segmentos retos na orla, vegetação simplificada e um fundo pouco urbanizado.

## 4. Onde parar

Parei no piloto. As outras lagoas, a urbanização de toda a faixa de 1 km, a distribuição de arquivos por distância e as fachadas individuais aguardam aprovação. Para o restante, manteria a água e o relevo como base única. Usaria setores de cerca de 400 m para baixar plantas e detalhes, com prédios distantes reduzidos ao contorno e à altura. Sem desenhar ruas ou casas para preencher faltas no mapa.

Para uma casa específica, primeiro confira o telhado com **Marcar um lugar**. O teste usou o ponto de exemplo −22.93204323, −42.49327738 e o link `#lugar=-1514.9,-770.8`. Não é uma identificação de Airbnb. Para uma fachada fiel, fotos próprias de frente e das duas diagonais com uma medida conhecida valem mais que um voo panorâmico. Não recomendo um voo novo para este piloto.

## 5. Reproduzir e conferir

Execute `./piloto.sh` na raiz do repositório. O script recupera a base Git `13fcc15`, gera os arquivos, serve apenas em loopback, salva fotos, confere o GLB bruto e o decodificado e testa o navegador. Requer histórico Git local com essa revisão, Python 3, Bash, uv, curl, npm, Node e Chrome. O diretório de saída padrão é `../saquarema-3d-copias/piloto-canal/`. `canal.html` contém a cena offline e `comparar.html` reúne os pares de fotos. O arquivo `execucao.log` registra a duração e os resultados. A primeira carga local sem compressão HTTP passou de 5.752.846 para 6.014.117 bytes, incluindo bibliotecas, site, máscara e modelos. O total soma os corpos das respostas registrados pelo navegador e exclui cabeçalhos e a galeria de aprovação.

**Gasto novo US$ 0.** Na última execução, 22 s de geração e 121 s no total com capturas e testes (0,0336 h). Empacotar o HTML offline levou mais 0,28 s, medidos à parte. O teste sem rede no Chrome abriu o canal, entrou e saiu do drone. Para compartilhar o protótipo offline é preciso enviar o arquivo também. O link local isolado não funciona em outro computador. Nenhum crédito, serviço pago, GPU ou publicação. A conta não precifica energia nem tempo da máquina já disponível. Chrome em SwiftShader, com um navegador por vez. Verificações de sensor, dois dedos, limites, pouso, volta, teclado, controle simulado e saída do drone, marcação por coordenadas, link, ondas e campeonato. Estes dois últimos foram conferidos por renderização, sem validação física da onda. Faltam teste em celular real, controle físico, reconhecimento por moradores e conferência da casa desejada.

Créditos sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Saquarema 3D, de Carlos Felipe. © OpenStreetMap contributors, Overture Maps Foundation, Google Research Open Buildings Temporal V1. Produzido com Copernicus WorldDEM-30 © DLR e.V. 2010–2014 e © Airbus Defence and Space GmbH 2014–2018, fornecido no âmbito do COPERNICUS pela União Europeia e pela ESA. Todos os direitos reservados.

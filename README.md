# Doce Sabor — Confeitaria Experience
## Protótipo funcional v0.6

Landing page estática de catálogo e orçamento para Doce Sabor Confeitaria, Marcelândia–MT, chef Jacqueline. Não é e-commerce: nenhuma compra é finalizada no site, nenhuma mensagem é enviada automaticamente e os preços não são publicados.

## Executar
Extraia o ZIP. Abra a pasta DoceSabor e clique duas vezes em index.html para navegar localmente. O site usa scripts clássicos locais e funciona sem conexão, exceto links externos. Para testar em contexto HTTP (recomendado), com Python instalado: na pasta, execute `python -m http.server 8000` e acesse http://localhost:8000. Também pode servir por Live Server / GitHub Pages / Vercel sem etapa de build.

## Estrutura
- index.html — página e diálogos.
- styles.css — estilos responsivos, paleta oficial, fontes locais e fallbacks.
- js/catalogo.js — produtos, composição, categorias e configuração sazonal.
- js/order.js — regras de cesta e geração de mensagem (lógica testável).
- js/app.js — interface de catálogo, filtros, formulário de produtos, cesta, persistência local e WhatsApp.
- js/scenes.js — 3 cenas procedurais originais em Three.js: composição gourmet aprimorada com iluminação HDR procedural, materiais com relevo, pistaches instanciados, cacau, forminhas frisadas, pralinés dourados, cerâmica e tecido; bolo em camadas e verrine. Clique em Explorar 3D; arraste horizontalmente ou use as setas (foco na cena). Computadores sem WebGL mantêm a foto.
- assets — imagens, fontes e biblioteca Three.js local com licenças.
- tests — testes Node sem dependências externas.

## Regras confirmadas
- Doces: mínimo de 30 unidades **por sabor/modelo**, em incrementos de 5 (30, 35, 40, 45…); o formulário e a cesta recusam outros valores. Bolos e sobremesas mantêm quantidade mínima 1 e incremento unitário. Quantidades antigas incompatíveis são arredondadas para o próximo valor permitido ao restaurar a cesta, com aviso para revisão.
- Antecedência de cinco dias corridos a partir da data local de Marcelândia (America/Cuiaba).
- Somente retirada: R. Emílio Borin, 1559, Centro, Marcelândia – MT. Agendar data e horário com Jacqueline.
- Nenhum preço ou pagamento online. Cesta persistida no navegador com LocalStorage.
- WhatsApp 55 66 99612-4820: texto pré-preenchido, consumidor revisa antes de enviar.
- Sazonais: desativados; só aparecem quando uma campanha estiver ativada.

## Catálogo e filtros
O catálogo possui 84 registros. As categorias Tradicional, Gourmet, Frutados, Castanhas, Especiais e Caramelizados (24 registros) foram atualizadas conforme as duas listas enviadas por Jacqueline em 28/12/2026. Bolos e sobremesas foram revisados na v0.6; as demais categorias permanecem conforme as revisões anteriores. Chocomelo e Copinho de uva recebem a identificação de lançamento. A torta exige a escolha de Limão ou Maracujá, com mínimo de 30 unidades por sabor; a cesta separa as duas escolhas. A indicação “Tradicional Cento” foi interpretada como nome da linha, sem alterar o mínimo de 30 previamente confirmado. Os itens podem ser atualizados no arquivo js/catalogo.js. Revise disponibilidade, nomes comerciais e ingredientes com Jacqueline antes de publicar. Doces alcoólicos estão identificados na descrição.

Cada produto possui `allergens`, objeto com cinco chaves: sugar, dairy, gluten, eggs e nuts. Valores:
- `contains` — a descrição/nome indica ingrediente relacionado.
- `suspected` — presença provável a partir dos ingredientes, nome ou tipo de preparo.
- `unknown` — presença não indicada na informação disponível; não significa ausência.
- `free` — ausência validada pela confeiteira após revisar receita e ingredientes.

A triagem preliminar foi aplicada aos 75 registros em v0.4 e atualizada para os 84 registros na v0.6 a partir dos nomes, descrições e tipologia dos produtos. A seleção é cumulativa e exibe somente produtos com `free` para todas as restrições escolhidas. Em v0.5, a opção de consulta e as indicações de triagem foram retiradas da interface pública; a revisão é de uso interno. Enquanto não houver produtos validados, a seleção de restrições leva a um resultado vazio e disponibiliza contato com Jacqueline. A mensagem de orçamento inclui as restrições. Consulte docs/revisao-restricoes.csv para a matriz de evidências e a coluna reservada à validação de cada restrição e contato cruzado. Para registrar a confirmação, utilize ALLERGEN_REVIEW em js/catalogo.js; a revisão substitui a inferência apenas para as chaves validadas. O filtro não certifica ausência de contato cruzado. “Nenhuma” restaura o catálogo inteiro. Os itens antigos da cesta que não atendem às restrições atuais são sinalizados. O filtro Açúcar considera açúcares totais, não apenas açúcar adicionado. Para maior precaução, a categoria oleaginosas considera também amendoim.

Para cadastrar a temporada, preencha `SEASON` com título, active:true e produtos com IDs únicos usando a mesma estrutura dos outros itens. Use active:false para ocultar a seção. É possível ocultar produtos individualmente com active:false.

## Identidade e imagens
- Paleta oficial: #BB1E1F / #8C3B22 / #EDD080 / #F0F0F0; tons claros complementares.
- Logo e fotografia da chef: arquivos fornecidos pelo usuário.
- Tipografia de protótipo: Cormorant Garamond + DM Sans, licenças OFL incluídas. A pasta oficial indica Aurora + Quicksand; substituir após obtenção/validação dos arquivos e licença web da Aurora.
- 35 arquivos de fotografias recebidas do usuário estão em assets/images/produtos (incluindo Morango Folhado), mapeados para 36 produtos. A foto conjunta mostra brigadeiro e beijinho; a foto de torta mostra a opção limão. Os outros 48 produtos têm referências visuais individuais geradas com IA, não fotografias reais da Doce Sabor. Os rótulos visíveis “Foto da linha” e “Referência” foram removidos conforme solicitado. Não use essas imagens para inferir ingredientes nem confirmar a apresentação final. A chef deve validar ou substituir as referências antes da publicação.
- Modelos 3D são procedurais, não scans de produtos reais; ativação sob demanda para priorizar desempenho. A biblioteca é a versão local Three.js (licença anexada).
- A seção de eventos mantém uma referência visual própria gerada e aponta para o Instagram. O catálogo foi reorganizado em grupos por categoria, com menu lateral e seletor móvel, busca, filtros de restrições independentes e ação para limpar filtros. A vista inicial mostra três grupos; “Ver mais categorias” mostra os próximos. Em linhas extensas, “Ver todos” abre a categoria inteira, paginada de 12 em 12.
- O rodapé inclui o contato de desenvolvimento conforme o padrão dos projetos do João.

## Testes realizados
Execute na pasta:
```
node tests/catalogo.test.cjs
node tests/scenes.test.cjs
node tests/interface.test.cjs
```
Os testes verificam IDs únicos, regras de mínimo e antecedência (inclusive mudança de ano), compatibilidade cumulativa, presença/desconhecimento de ingredientes, montagem e edição de cesta, mensagem de orçamento e criação geométrica das três cenas utilizando o Three.js com renderizador simulado. A sintaxe dos scripts e as referências de arquivos locais foram conferidas. Também foi executado um smoke test de interface em DOM simulado: busca, seleção cumulativa, diálogo de produto, validação, persistência, cesta e montagem da URL de WhatsApp.

Execute o roteiro abaixo antes da primeira publicação em dispositivos físicos:
1. Abra index.html no desktop e no celular. Confira navegação, logo, foto, catálogo e responsividade.
2. Busque por “pistache”, selecione categorias e clique em Ver mais produtos.
3. Abra o filtro, selecione uma ou mais restrições; o modo estrito fica vazio sem composições validadas. O resultado deve ficar vazio até a validação; volte a “Nenhuma” para restaurar o catálogo.
4. Adicione um brigadeiro, tente 29, 31 e 37 (devem ser recusados), use 30, 35 ou 40. Confira o formulário simplificado e o botão da cesta ao final do catálogo.
5. Adicione um bolo: número de pessoas, sabor, recheio, decoração e quantidade. Teste também sobremesa.
6. Abra a cesta, altere a quantidade, remova/edite uma linha, recarregue a página e confira persistência.
7. Escolha uma data de retirada anterior ao limite de 5 dias (deve ser recusada), depois uma válida.
8. Clique em Solicitar orçamento e confira o número comercial, texto, quantidades, campos de personalização, retirada, data e restrições. Não envie uma mensagem de teste sem combinar com Jacqueline.
9. Ative as três cenas (as duas de encomendas estão na seção expansível), gire com mouse/toque, desligue para restaurar as fotos; teste em modo de movimento reduzido e dispositivo sem WebGL.
10. Verifique acessibilidade e desempenho (Lighthouse/PageSpeed após deploy), especialmente contraste, navegação por teclado, estabilidade e carregamento das cenas.
11. Confirme autorização de publicação dos materiais, catálogo e dados da marca. Defina domínio e URL canônica somente após a escolha da hospedagem.

## Fontes de conteúdo
- Instagram oficial: https://www.instagram.com/doce_saborjacque/
- Linktree: https://linktr.ee/66996124820
- Brigadeiros: https://drive.google.com/file/d/1VcfoQRKWIU6U3iUvqzTxWCYrg5_fWfLw/view
- Doces finos: https://drive.google.com/file/d/15aJZOhJoVHJ46h7IC78lnI6Jkss0SiEY/view
- Manual da marca: https://drive.google.com/drive/folders/1vlOSfI748BEhrCWpRRWwZBVc3_cp_6JM

## Pesquisa de referências visuais (v0.3)
Pesquisa em 28/12/2026 para orientar a tipologia de confeitaria e gerar referências individuais com base nas descrições já cadastradas. Não foram copiadas fotografias de fabricantes ou confeitarias concorrentes; os arquivos WebP de assets/images/referencias são recortes de imagens originais geradas por IA, com procedência documentada internamente. As fontes abaixo são apenas referências de pesquisa, não fontes das receitas ou das fotos de Jacqueline.

- Brigadeiro de leite em pó: https://www.mococa.com.br/wp-content/uploads/2024/05/LivroReceitas_Mococa.pdf#page=14
- Brigadeiro Prestígio: https://www.receitasmais.com.br/doces-e-sobremesas/brigadeiro-prestigio/
- Tipologias de bombons, conchinhas, tarteletes e doces finos: https://www.geovanabauerdocesfinos.com.br/produto/Doces-Finos
- Verrines, trufas e doces finos: https://www.anacrisdoces.com.br/menu
- Doces de casamento, verrines e copinhos: https://www.aveladoces.com.br/nossos-doces/busca
- Copo de sobremesa em camadas: https://pedido.brendi.com.br/sabormixbrasil/produto/copo-da-felicidade-pistache-ninho-e-brownie
- Estudo de apresentação de confeitaria: https://commons.wikimedia.org/wiki/File:Eclair_and_tarts_on_checkerboard_surface.jpg

## Identidade v0.3
Logo exibida com proporção original, sem cortar a arte. O favicon foi simplificado para um coração creme em fundo vermelho, em SVG, ICO (16–64 px) e PNG 180 px para Apple Touch. Ações de adição à cesta usam verde; as demais ações mantêm a paleta de marca.

### Validação da versão 0.3
Além dos três testes Node, foram verificados no Chromium headless os layouts de 1440 × 960 e 390 × 844, o carregamento dos 75 produtos, os filtros, a busca, a seleção por categoria no desktop e no celular, a cesta, a opção de sabor, o cabeçalho e o rodapé. A cena principal foi ativada e renderizada com WebGL em software; o fallback foi observado em ambiente sem WebGL. O desempenho em dispositivos físicos e a aparência final das referências de produtos dependem de validação antes da publicação.

## Novidades e validação da versão 0.4
- Acesso adicional à cesta depois da lista, com total de itens e unidades.
- Doces de sabor/modelo fixo pedem quantidade e observações; a torta pede a variante obrigatória. Campos de sabor e personalização permanecem onde são pertinentes (bolos, sobremesas e doces personalizáveis). 
- Botões de quantidade e edição respeitam a regra dos múltiplos de cinco para doces.
- Ícones em Instagram e WhatsApp e moldura decorativa atrás da foto de Jacqueline na paleta oficial.
- Novo acabamento procedural para os doces em 3D: mapa HDR local, iluminação de estúdio, materiais físicos, texturas de relevo, geometria suavizada dos pedaços de pistache, gradientes de cor e sombras de contato. O modelo permanece uma aproximação artística, sem escaneamento dos produtos.
- Triagem preliminar de restrições para todos os produtos e matriz de revisão em ../Documentacao-interna/revisao-restricoes.csv.

Os três testes Node passaram. Testado no Chromium em 1440 × 960 e 390 × 844: formulários fixos e variantes, quantidade mínima e incrementos, cesta e edição, acesso ao fim do catálogo, filtros de restrições e modo de consulta, URL de orçamento e layout; cena principal renderizada em WebGL em software. Sem envio efetivo de mensagem. Desempenho em dispositivos físicos, classificação alimentar e aparência real dos produtos continuam pendentes de validação pré-publicação.

## Versão 0.5 — contato, filtros, fotos, SEO e desempenho
- Filtro alimentar destacado em vermelho e sem modo de consulta não validada. Informações de triagem e matriz de revisão não são apresentadas ao cliente. A validação dos ingredientes é indispensável antes de liberar produtos no filtro.
- Retirada do texto explicativo sobre múltiplos de 5 no formulário; regras de mínimo, passo e limite continuam implementadas.
- Nova foto e descrição do Morango Folhado, na categoria Sobremesas (quantidade mínima e unidade preservadas). Informações da composição atualizadas na matriz de revisão.
- Contato em duas colunas no desktop e empilhado no mobile. Mapa Google incorporado por consulta de endereço, com carregamento ao se aproximar da seção, links de busca no Google Maps e navegação. Ainda não tem ficha de empresa: confirmar o posicionamento da marca no Maps após o cadastro. Os links permanecem disponíveis caso a incorporação não carregue.
- Recursos otimizados: fontes WOFF2 locais com WOFF de fallback, logotipo e retrato redimensionados, fotos responsivas e carregamento tardio, imagem principal priorizada; biblioteca Three.js e mapa carregados sob demanda/na proximidade da seção.
- SEO: título descritivo, descrição, idioma pt-BR, metadados sociais, dados estruturados Bakery com o endereço fornecido, links descritivos, textos alternativos e robots.txt.
- Resultados Lighthouse e método em ../Documentacao-interna/Auditoria/analise-v0.5.md, com relatórios HTML.
- Publique apenas a pasta DoceSabor (index.html, styles.css, js, assets e robots.txt). Não publique a pasta Documentacao-interna, que contém a revisão de composição e os relatórios técnicos. O README e os testes também podem ficar fora da hospedagem pública.
- Após definir o domínio, acrescentar URL canônica, og:url, og:image absoluta e sitemap.xml com o endereço publicado; cadastrar e verificar o domínio no Google Search Console. Usar hospedagem com HTTPS, cache e compressão HTTP; executar novamente o Lighthouse.


## Versão 0.6 — catálogo e galeria de bolos (29/12/2026)
- Substituição das referências de leite em pó e Prestígio pelas fotografias encaminhadas. Os três bolos (Chantilly, Ganache e Buttercream) e oito sobremesas novas possuem fotos independentes. A grafia Banoffee segue o nome usual da torta.
- O antigo Bolo personalizado foi substituído por três produtos, cada qual com quantidade, pessoas por bolo, sabor da massa, recheio, tema/decoração e observações. O antigo produto Sobremesa personalizada deu lugar a oito produtos específicos, mantendo Morango folhado e Copo da felicidade como opções adicionais preexistentes. O tamanho/porções e as observações são informados ao encomendar cada sobremesa.
- Galeria de bolos na seção Encomendas, com fotografias grandes em proporção vertical, botões de personalização e ampliação por toque/clique. O catálogo reflete os mesmos produtos, mantendo os filtros. O acesso às sobremesas seleciona a categoria no catálogo. As duas cenas 3D continuam disponíveis no painel expansível. As fotos novas foram preservadas no formato WebP recebido e acompanhadas por miniaturas de 360 px para reduzir transferência no mobile.
- Cestas antigas com os dois itens genéricos recebem aviso para selecionar novamente as opções; não é feita associação automática a uma cobertura ou sobremesa específica. Os demais itens persistidos são preservados.
- As receitas e restrições das novas opções não foram confirmadas. A matriz de triagem foi atualizada sem marcar ausências com base em fotos; validação com Jacqueline permanece necessária.
- Referência visual: o perfil https://www.instagram.com/etabolobomm redirecionou para login, portanto a apresentação editorial é original e não uma reprodução do catálogo externo.
- Os testes Node de dados, interface simulada, cesta/WhatsApp e cenas 3D passaram. O teste adicional tests/browser-v06.cjs exige Playwright e Chromium instalados; a tentativa nesta sessão não foi possível porque o executável do navegador estava ausente. Recomenda-se a inspeção visual no desktop e mobile antes do deploy.

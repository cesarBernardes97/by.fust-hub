/* Conteúdo das páginas de saiba mais. Cada afirmação aqui foi conferida no código do app.
   As telas são capturas do próprio programa (public/site/<modulo>/<tela>_dark|light.webp). */

const BLOCOS_URL = process.env.NEXT_PUBLIC_BLOCOS_URL || "https://blocos.byfust.com.br";
const CHUMBADOR_URL = process.env.NEXT_PUBLIC_CHUMBADOR_URL || "https://chumbador.byfust.com.br";

export interface InfoModulo {
  key: string;
  nome: string;
  familia: string;
  status: "ativo" | "beta" | "breve";
  url?: string;
  /** o que o módulo calcula, no singular: "bloco", "pilar" */
  objeto: string;
  frase: string;
  pontos: string[];
  /** galeria de tipos: captura + título */
  tipos?: { titulo: string; nota: string; img: string; /** largura máxima da captura, px (galeria em pé) */ largura?: number };
  /** telas do programa, na ordem do fluxo */
  telas: { img: string; rotulo: string; legenda: string }[];
  /** páginas do memorial de exemplo */
  memorial?: { nota: string; paginas: { img: string; legenda: string }[] };
  destaques: { titulo: string; texto: string }[];
  normas: { codigo: string; uso: string }[];
}

export const INFO: Record<string, InfoModulo> = {
  blocos: {
    key: "blocos",
    nome: "BY.BLOCOS",
    familia: "Estruturas de concreto",
    status: "ativo",
    url: BLOCOS_URL,
    objeto: "bloco",
    frase: "Bloco sobre estacas por bielas e tirantes, em 3D.",
    pontos: [
      "17 tipologias prontas e o contorno livre",
      "Bielas, tirantes e nós verificados pela NBR 6118:2023",
      "Memorial de cálculo em PDF num clique",
    ],
    tipos: {
      titulo: "Escolha o bloco",
      nota: "De 1 a 9 estacas, em linha, retangular, trapezoidal, pentagonal, hexagonal e octogonal. Ou desenhe o seu.",
      img: "/site/blocos/galeria",
    },
    telas: [
      { img: "/site/blocos/layout", rotulo: "Layout", legenda: "Planta cotada do bloco, das estacas e dos pilares." },
      { img: "/site/blocos/calc3d", rotulo: "3D", legenda: "O bloco montado em 3D, com pilares e estacas." },
      { img: "/site/blocos/tecnico", rotulo: "Bielas e tirantes", legenda: "Cada biela e cada tirante no espaço, com a armadura e o η de cada verificação ao lado." },
      { img: "/site/blocos/resultados", rotulo: "Resultados", legenda: "Resumo do bloco aprovado, com exportação para PDF e Excel." },
    ],
    memorial: {
      nota: "Exemplo real: bloco de 4 estacas, saído do botão Exportar PDF. São 10 folhas.",
      paginas: [
        { img: "/site/blocos/mc_p01", legenda: "Resultado, planta de forma e corte" },
        { img: "/site/blocos/mc_p02", legenda: "Dados de entrada e perspectiva 3D" },
        { img: "/site/blocos/mc_p03", legenda: "Reações e área de influência das estacas" },
        { img: "/site/blocos/mc_p04", legenda: "Modelo de bielas e tirantes com os esforços" },
        { img: "/site/blocos/mc_p06", legenda: "Tirantes: armadura necessária e adotada" },
        { img: "/site/blocos/mc_p07", legenda: "Regiões nodais, nó a nó" },
        { img: "/site/blocos/mc_p08", legenda: "Ancoragem dos tirantes" },
        { img: "/site/blocos/mc_p10", legenda: "Quadro resumo das verificações" },
      ],
    },
    destaques: [
      { titulo: "Modelo 3D de verdade", texto: "Bielas e tirantes no espaço, com a carga repartida entre todas as estacas." },
      { titulo: "Vários pilares no bloco", texto: "Retangular, circular, em L ou em C, com posição e rotação livres." },
      { titulo: "Estaca inclinada", texto: "Inclinação, azimute e diâmetro por estaca." },
      { titulo: "Nós pela norma nova", texto: "CCC, CCT e CTT contra 0,85, 0,72 e 0,60·αv2·fcd (item 22.3.2)." },
      { titulo: "Armadura pronta", texto: "Bitola, número de barras e ancoragem de cada tirante." },
      { titulo: "PDF e Excel", texto: "Memorial completo e planilha, sem montar nada à mão." },
    ],
    normas: [
      { codigo: "NBR 6118:2023", uso: "Bielas e nós (item 22.3.2) e blocos sobre estacas (item 22.7)" },
    ],
  },
  chumbador: {
    key: "chumbador",
    nome: "BY.CHUMBADOR",
    familia: "Aço e ancoragens",
    status: "ativo",
    url: CHUMBADOR_URL,
    objeto: "chumbador",
    frase: "Placa de base e chumbadores de pilar metálico, do perfil ao cone de arrancamento.",
    pontos: [
      "16 tipos de chumbador, 14 já calculados",
      "Placa, chumbadores e concreto pela NBR 8800:2024",
      "Memória de cálculo em PDF e Excel",
    ],
    tipos: {
      titulo: "Escolha o chumbador",
      nota: "Pré-instalados (porca e chapa, placa de ancoragem, gancho em L e em J, pinos com cabeça, insert) e pós-instalados (expansão, químico, parafuso para concreto, undercut). Cada cartão mostra o corte da peça no bloco.",
      img: "/site/chumbador/tipos",
      largura: 760,
    },
    telas: [
      { img: "/site/chumbador/planta", rotulo: "Planta", legenda: "Planta da base cotada, com a zona comprimida, os chumbadores tracionados e o balanço que governa a placa." },
      { img: "/site/chumbador/lado", rotulo: "Planta e corte", legenda: "Planta e corte A-A lado a lado, com a linha neutra, a tração em cada chumbador e a reação do concreto." },
      { img: "/site/chumbador/calc3d", rotulo: "3D", legenda: "A base montada em 3D: perfil, placa, graute, chumbadores e a ancoragem dentro do bloco." },
      { img: "/site/chumbador/memoria", rotulo: "Memória", legenda: "A memória de cálculo na tela, pronta para exportar em PDF ou Excel." },
    ],
    memorial: {
      nota: "Exemplo real: pilar W 310 × 117 com 4 chumbadores de 25 mm, N = 100 kN e M = 50 kN·m, saído do botão Exportar PDF. São 17 folhas.",
      paginas: [
        { img: "/site/chumbador/mc_p01", legenda: "Resultado e planta da base" },
        { img: "/site/chumbador/mc_p02", legenda: "Corte na linha de chumbadores" },
        { img: "/site/chumbador/mc_p04", legenda: "Perspectiva 3D e materiais" },
        { img: "/site/chumbador/mc_p06", legenda: "Caso de cálculo e equilíbrio da base" },
        { img: "/site/chumbador/mc_p08", legenda: "Cortante, momento e deformada da placa" },
        { img: "/site/chumbador/mc_p11", legenda: "Cone de arrancamento em planta e em corte" },
        { img: "/site/chumbador/mc_p12", legenda: "Cone em 3D e estouro lateral" },
        { img: "/site/chumbador/mc_p16", legenda: "Quadro resumo das verificações" },
      ],
    },
    destaques: [
      { titulo: "Do perfil ao bloco", texto: "Placa de base, chumbadores, pressão no concreto, argamassa de assentamento e dimensões do bloco numa conta só." },
      { titulo: "Perfis de catálogo", texto: "W e HP laminados, I de abas inclinadas e soldados CS, CVS e VS, com as propriedades do fabricante." },
      { titulo: "Caso de cálculo automático", texto: "Compressão centrada, pequena ou grande excentricidade: o programa acha o caso e mostra a linha neutra e os chumbadores tracionados." },
      { titulo: "Cortante por três caminhos", texto: "Atrito entre placa e argamassa, nos próprios chumbadores ou num cisalhador soldado sob a placa." },
      { titulo: "Cone de arrancamento", texto: "Cone, estouro lateral e ruptura de borda pela EN 1992-4:2018, com a área projetada desenhada em planta e em 3D." },
      { titulo: "Dois métodos", texto: "NBR 8800:2024 para projeto e o manual do CBCA (Bellei, 2009) para conferir os exemplos resolvidos." },
    ],
    normas: [
      { codigo: "NBR 8800:2024", uso: "Placa de base, chumbadores e pressão de contato (itens 6.3, 6.6.5 e 6.7), com a Errata 1:2025" },
      { codigo: "EN 1992-4:2018", uso: "Cone de arrancamento, estouro lateral e ruptura de borda do concreto" },
      { codigo: "CBCA (Bellei, 2009)", uso: "Interfaces aço-concreto: tipos de chumbador, distâncias mínimas e exemplos resolvidos" },
    ],
  },
};

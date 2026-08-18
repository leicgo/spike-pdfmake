import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import pdfMake from 'pdfmake';
import type { TDocumentDefinitions, TFontDictionary } from 'pdfmake/interfaces';
import {getLogo} from "./logo";
import {createTableSection, TableTemplate} from "./section-table";
import {createTextSection, TextSectionData} from "./section-text";

const ROBOTO_REGULAR_FONT = require.resolve('pdfmake/fonts/Roboto/Roboto-Regular.ttf');
const ROBOTO_MEDIUM_FONT = require.resolve('pdfmake/fonts/Roboto/Roboto-Medium.ttf');
const ROBOTO_ITALIC_FONT = require.resolve('pdfmake/fonts/Roboto/Roboto-Italic.ttf');
const ROBOTO_MEDIUM_ITALIC_FONT = require.resolve('pdfmake/fonts/Roboto/Roboto-MediumItalic.ttf');
const ALLOWED_LOCAL_FILES = new Set([
  ROBOTO_REGULAR_FONT,
  ROBOTO_MEDIUM_FONT,
  ROBOTO_ITALIC_FONT,
  ROBOTO_MEDIUM_ITALIC_FONT,
]);

const ROBOTO_FONTS: TFontDictionary = {
  Roboto: {
    normal: ROBOTO_REGULAR_FONT,
    bold: ROBOTO_MEDIUM_FONT,
    italics: ROBOTO_ITALIC_FONT,
    bolditalics: ROBOTO_MEDIUM_ITALIC_FONT,
  },
};

pdfMake.setFonts(ROBOTO_FONTS);
pdfMake.setUrlAccessPolicy(() => false);
pdfMake.setLocalAccessPolicy((path) => ALLOWED_LOCAL_FILES.has(resolve(path)));

export const DEFAULT_OUTPUT_PATH = 'output/ola-staker.pdf';

const template = {
  title: "Olá Staker,",
  sectionSummary: {
    sectionHeader: "Segue abaixo o COMPROVABET – Comprovante de Resultados em Apostas em Loterias de Quota Fixa.",
    tableHeaders: ["Campo", "Valor"],
    rowHeaders: ["Ano-calendário", "Data de Emissão"],
  } satisfies TableTemplate,
  sectionOperatingAgent: {
    sectionHeader: "1 - Identificação do Agente Operador",
    tableHeaders: ["Campo", "Valor"],
    rowHeaders: ["Razão Social", "CNPJ", "Marca Comercial"],
  } satisfies TableTemplate,
  sectionBettor: {
    sectionHeader: "2 - Identificação do Apostador",
    rowHeaders: ["Nome Completo", "CPF"],
  } satisfies TableTemplate,
  sectionBettingResults: {
    sectionHeader: "3. Resultado Anual das Apostas – Ano-calendário (R$)",
    tableHeaders: ["Natureza da Aposta", "Ganhos (R$)", "Perdas (R$)", "Resultado Líquido Anual"],
    rowHeaders: ["Eventos reais de temática esportiva", "Eventos virtuais de jogos on-line"],
  } satisfies TableTemplate,
  sectionAccountBalance: {
    sectionHeader: "4. Saldos da Conta Gráfica do Apostador (R$)",
    tableHeaders: ["Data de Referência", "Saldo Consolidado"],
    rowHeaders: [
      (year: string) => `${year} do ano anterior`,
      (year: string) => `${year} do ano das apostas`,
    ],
  } satisfies TableTemplate,
  sectionLegal: {
    sectionHeader: "5. Declaração Legal Obrigatória",
    paragraphs:[
      `O contribuinte deverá verificar se os valores informados neste comprovante somados aos valores informados por outros agentes operadores de apostas implicam apuração e posterior pagamento do Imposto sobre a Renda das Pessoas Físicas - IRPF. Para isso, o contribuinte poderá consultar aplicação disponibilizada pela Secretaria Especial da Receita Federal do Brasil.`,
      `Caso o contribuinte esteja obrigado à apresentação da Declaração de Ajuste Anual - DAA do IRPF, deverá nela informar o valor dos saldos das contas gráficas do apostador, constantes deste comprovante e de comprovantes fornecidos por outros agentes operadores de apostas, na Ficha de Bens e Direito.`,
    ],
  } satisfies TextSectionData,
  sectionTax: {
    sectionHeader: "6. Observações Fiscais",
    paragraphs: [
        `Este comprovante não implica retenção de imposto pelo agente operador.`,
        `A apuração, declaração e eventual recolhimento do IRPF são de responsabilidade exclusiva do apostador.`,
        `Documento emitido para fins de cumprimento de obrigação acessória.`,
        `Em caso de dúvidas, conte com nosso time: atendimento via chat ou telefone, sempre à disposição.`,
    ]
  } satisfies TextSectionData,
};

const data = {
  calendarYear: "2025",
  issueDate: "20/07/2026",
  corprateName: "Stake Brazil LTDA (“Stake Brasil”)",
  taxId: "56.525.936/0001-90",
  tradeName: "Stake Brasil",
  bettorName: "Daniel Mozetto Mellado",
  cpf: "272.610.098-81",
  sportsWinnings: "0,00",
  sportsLosses: "0,30",
  sportsNetResult: "-0,30",
  casinoWinnings: "0,00",
  casinoLosses: "2,20",
  casinoNetResult: "-2,20",
  prevYear: "31/12/2024",
  betYear: "31/12/2025",
  balancePrevYear: "0.00",
  balanceBetYear: "9,80",
}

const createTitleDocumentDefinition = async ():Promise<TDocumentDefinitions> => {

  const logoUrl = await getLogo("https://i.imgur.com/tlt4LPD.png");

  return {
    pageMargins: [60, 15, 60, 15],
    content: [
      {
        table: {
          widths: ["*"],
          body: [
            [
              {
                image: logoUrl,
                width: 50,
                style: "logo",
              }
            ]
          ]
        },
        layout: "noBorders",
      },
      {
        text: template.title,
        style: "title",
      },
      ...createTableSection(template.sectionSummary, {
        data: [[data.calendarYear], [data.issueDate]],
      }),
      ...createTableSection(template.sectionOperatingAgent, {
        data: [
            [data.corprateName],
            [data.taxId],
            [data.tradeName],
        ]
      }),
      ...createTableSection(template.sectionBettor, {
        data: [
            [data.bettorName],
            [data.cpf],
        ]
      }),
      ...createTableSection(template.sectionBettingResults, {
        data: [
            [data.sportsWinnings, data.sportsLosses, data.sportsNetResult],
            [data.casinoWinnings, data.casinoLosses, data.casinoNetResult],
        ]
      }),
      ...createTableSection(template.sectionAccountBalance, {
        rowHeaders: [
            data.prevYear,
            data.betYear,
        ],
        data: [
            [data.balancePrevYear],
            [data.balanceBetYear],
        ]
      }),
      ...createTextSection(template.sectionLegal),
      ...createTextSection(template.sectionTax),
    ],
    styles: {
      logo: {
        alignment: 'center',
        fillColor: '#000000',
        margin: [0, 5, 0, 5],
      },
      title: {
        fontSize: 16,
        bold: true,
        margin: [0, 10, 0, 0],
      },
      sectionHeader: {
        fontSize: 10,
        margin: [0, 10, 0, 0],
      },
      paragraph: {
        fontSize: 8,
        margin: [0, 10, 0, 0],
      },
      table: {
        margin: [0, 10, 0, 0],
      }
    },
  };
}

export async function generateTitlePdf(outputPath = DEFAULT_OUTPUT_PATH): Promise<string> {
  const resolvedOutputPath = resolve(outputPath);

  await mkdir(dirname(resolvedOutputPath), { recursive: true });
  const def = await createTitleDocumentDefinition();
  await pdfMake.createPdf(def).write(resolvedOutputPath);

  return resolvedOutputPath;
}

if (require.main === module) {
  generateTitlePdf()
    .then((outputPath) => {
      console.log(`PDF generated at ${outputPath}`);
    })
    .catch((error: unknown) => {
      console.error('Failed to generate PDF:', error);
      process.exitCode = 1;
    });
}

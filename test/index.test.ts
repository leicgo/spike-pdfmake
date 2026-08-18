import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createTableSection } from '../src/section-table';

describe('createTableSection', () => {
    it('creates a pdfmake section heading and table from a template and data', () => {
        const section = createTableSection(
            {
                sectionHeader: '3. Resultado Anual das Apostas – Ano-calendário (R$)',
                tableHeaders: ['Natureza da Aposta', 'Ganhos (R$)', 'Perdas (R$)', 'Resultado Líquido Anual'],
                rowHeaders: [
                    'Eventos reais de temática esportiva',
                    (eventType) => `Eventos virtuais de ${eventType}`,
                ],
            },
            {
                rowHeaders: ['', 'jogos on-line'],
                data: [
                    ['0,00', '0,30', '-0,30'],
                    ['0,00', '2,20', '-2,20'],
                ],
            },
        );

        const tableSection = section[1] as any;

        assert.equal((section[0] as any).text, '3. Resultado Anual das Apostas – Ano-calendário (R$)');
        assert.deepEqual(tableSection.table.widths, ['auto', '*', '*', '*']);
        assert.equal(tableSection.table.headerRows, 1);
        assert.equal(tableSection.layout.hLineWidth(), 0.5);
        assert.equal(tableSection.layout.vLineWidth(), 0.5);
        assert.equal(tableSection.layout.hLineColor, '#bdbdbd');
        assert.equal(tableSection.layout.vLineColor, '#bdbdbd');
        assert.deepEqual(tableSection.table.body[0].map((cell: { text: string }) => cell.text), [
            'Natureza da Aposta',
            'Ganhos (R$)',
            'Perdas (R$)',
            'Resultado Líquido Anual',
        ]);
        assert.deepEqual(tableSection.table.body[1].map((cell: { text: string }) => cell.text), [
            'Eventos reais de temática esportiva',
            '0,00',
            '0,30',
            '-0,30',
        ]);
        assert.deepEqual(tableSection.table.body[2].map((cell: { text: string }) => cell.text), [
            'Eventos virtuais de jogos on-line',
            '0,00',
            '2,20',
            '-2,20',
        ]);
    });

    it('creates a table without a header row when tableHeaders are omitted', () => {
        const section = createTableSection(
            {
                sectionHeader: '2 - Identificação do Apostador',
                rowHeaders: ['Nome Completo', 'CPF'],
            },
            {
                data: [
                    ['Daniel Mozetto Mellado'],
                    ['272.610.098-81'],
                ],
            },
        );

        const tableSection = section[1] as any;

        assert.deepEqual(tableSection.table.widths, ['auto', '*']);
        assert.equal(tableSection.table.headerRows, 0);
        assert.equal(tableSection.layout.hLineWidth(), 0.5);
        assert.equal(tableSection.layout.vLineWidth(), 0.5);
        assert.deepEqual(tableSection.table.body.map((row: Array<{ text: string }>) => row.map((cell) => cell.text)), [
            ['Nome Completo', 'Daniel Mozetto Mellado'],
            ['CPF', '272.610.098-81'],
        ]);
    });

    it('uses data for all columns when template rowHeaders are omitted', () => {
        const section = createTableSection(
            {
                sectionHeader: 'Plain table',
                tableHeaders: ['Campo', 'Valor'],
            },
            {
                data: [
                    ['Ano-calendário', '2025'],
                    ['Data de Emissão', '20/07/2026'],
                ],
            },
        );

        const tableSection = section[1] as any;

        assert.deepEqual(tableSection.table.widths, ['*', '*']);
        assert.equal(tableSection.table.headerRows, 1);
        assert.deepEqual(tableSection.table.body.map((row: Array<{ text: string }>) => row.map((cell) => cell.text)), [
            ['Campo', 'Valor'],
            ['Ano-calendário', '2025'],
            ['Data de Emissão', '20/07/2026'],
        ]);
    });

    it('passes an empty string to row header functions when row header data is not available', () => {
        const section = createTableSection(
            {
                sectionHeader: '4. Saldos da Conta Gráfica do Apostador (R$)',
                tableHeaders: ['Data de Referência', 'Saldo Consolidado'],
                rowHeaders: [(year) => year === '' ? 'do ano anterior' : `${year} do ano anterior`],
            },
            {
                data: [['0,00']],
            },
        );

        const tableSection = section[1] as any;

        assert.equal(tableSection.table.body[1][0].text, 'do ano anterior');
    });

    it('throws a helpful error when a data row has the wrong number of cells', () => {
        assert.throws(
            () => createTableSection(
                {
                    sectionHeader: 'Summary',
                    tableHeaders: ['Campo', 'Valor'],
                    rowHeaders: ['Ano-calendário'],
                },
                {
                    data: [['2025', 'extra cell']],
                },
            ),
            /Table row 1 has 2 cells, but template defines 1 non-row-header columns\./,
        );
    });
});


import type { Content, CustomTableLayout, TableCell } from 'pdfmake/interfaces';

export type TableRowHeaderTemplate = string | ((data: string) => string);
export type TableTemplate = {
    sectionHeader: string;
    tableHeaders?: string[];
    rowHeaders?: TableRowHeaderTemplate[];
}

export type TableData = {
    rowHeaders?: string[];
    data: string[][];
}

const createHeaderCell = (text: string): TableCell => ({
    text,
    bold: true,
    fillColor: '#eeeeee',
    fontSize: 9,
    margin: [4, 3, 4, 3],
})

const createBodyCell = (text: string, bold = false): TableCell => ({
    text,
    bold,
    fontSize: 9,
    margin: [4, 3, 4, 3],
})

const THIN_TABLE_BORDER_LAYOUT: CustomTableLayout = {
    hLineWidth: () => 0.5,
    vLineWidth: () => 0.5,
    hLineColor: '#bdbdbd',
    vLineColor: '#bdbdbd',
}

const resolveRowHeader = (
    rowHeaderTemplate: TableRowHeaderTemplate | undefined,
    rowHeaderData: string | undefined,
): string => {
    if (typeof rowHeaderTemplate === 'function') {
        return rowHeaderTemplate(rowHeaderData ?? '');
    }

    return rowHeaderTemplate ?? rowHeaderData ?? '';
}

export const createTableSection = (template: TableTemplate, data: TableData): Content[] => {
    const tableHeaders = template.tableHeaders ?? [];
    const rowHeaders = template.rowHeaders ?? [];
    const hasHeaderRow = tableHeaders.length > 0;
    const hasRowHeaderColumn = rowHeaders.length > 0;
    const dataColumnCount = hasHeaderRow
        ? tableHeaders.length - (hasRowHeaderColumn ? 1 : 0)
        : data.data[0]?.length ?? 0;

    if (hasRowHeaderColumn && rowHeaders.length !== data.data.length) {
        throw new Error(
            `Table row header count (${rowHeaders.length}) must match table data row count (${data.data.length}).`,
        );
    }

    data.data.forEach((row, rowIndex) => {
        if (row.length !== dataColumnCount) {
            throw new Error(
                `Table row ${rowIndex + 1} has ${row.length} cells, but template defines ${dataColumnCount} non-row-header columns.`,
            );
        }
    });

    if (hasRowHeaderColumn && data.rowHeaders !== undefined && data.rowHeaders.length !== data.data.length) {
        throw new Error(
            `Data row header count (${data.rowHeaders.length}) must match table data row count (${data.data.length}).`,
        );
    }

    const widths = [
        ...(hasRowHeaderColumn ? ['auto'] : []),
        ...Array.from({ length: dataColumnCount }, () => '*'),
    ];

    const body: TableCell[][] = [
        ...(hasHeaderRow ? [tableHeaders.map(createHeaderCell)] : []),
        ...data.data.map((row, rowIndex) => [
            ...(hasRowHeaderColumn
                ? [createBodyCell(resolveRowHeader(rowHeaders[rowIndex], data.rowHeaders?.[rowIndex]), true)]
                : []),
            ...row.map((cell) => createBodyCell(cell)),
        ]),
    ];

    return [
        {
            text: template.sectionHeader,
            style: "sectionHeader",
        },
        {
            table: {
                widths,
                headerRows: hasHeaderRow ? 1 : 0,
                body,
            },
            layout: THIN_TABLE_BORDER_LAYOUT,
            style: "table",
        },
    ]
}
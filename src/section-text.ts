export type TextSectionData = {
    sectionHeader: string;
    paragraphs: string[];
}

export const createTextSection = (data: TextSectionData) => {
    let result = [
        {
            text: data.sectionHeader,
            style: "sectionHeader",
        }
    ];
    data.paragraphs.forEach(paragraph => result.push({
        text: paragraph,
        style: "paragraph",
    }));
    return result;
}
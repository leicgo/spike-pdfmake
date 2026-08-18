
export const getLogo = async (url: string) => {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    // Get the image data as an ArrayBuffer
    const arrayBuffer = await response.arrayBuffer();

    // Convert the buffer to a Base64 string
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    // Extract the MIME type (e.g., image/png) from headers, defaulting to image/png
    const contentType = response.headers.get('content-type') || 'image/png';

    return `data:${contentType};base64,${base64}`;
}
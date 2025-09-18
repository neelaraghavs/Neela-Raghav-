
// This tells TypeScript that pdfjsLib is available globally, attached to the window object by the CDN script.
declare const pdfjsLib: any;

const CHUNK_SIZE_WORDS = 300; // Average chunk size in words
const OVERLAP_WORDS = 50; // Number of words to overlap between chunks

/**
 * Extracts text from an array of PDF files and splits it into manageable chunks.
 * @param files An array of File objects (must be PDFs).
 * @returns A promise that resolves to an array of text chunks.
 */
export const extractTextFromPdfs = async (files: File[]): Promise<string[]> => {
  // Set the worker source for pdf.js. This is crucial for performance and to avoid issues.
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

  let fullText = '';
  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n\n';
    }
  }

  return chunkText(fullText);
};

/**
 * Splits a long string of text into smaller, overlapping chunks.
 * @param text The full text to be chunked.
 * @returns An array of text chunks.
 */
const chunkText = (text: string): string[] => {
  const words = text.split(/\s+/); // Split by whitespace
  if (words.length <= CHUNK_SIZE_WORDS) {
    return [text];
  }

  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const chunkEnd = Math.min(i + CHUNK_SIZE_WORDS, words.length);
    const chunk = words.slice(i, chunkEnd).join(' ');
    chunks.push(chunk);
    i += (CHUNK_SIZE_WORDS - OVERLAP_WORDS);
    if (i >= words.length && chunkEnd < words.length) {
      // Ensure the last few words are not missed
      const finalChunk = words.slice(i - (CHUNK_SIZE_WORDS - OVERLAP_WORDS), words.length).join(' ');
      if (finalChunk.length > 0) chunks.push(finalChunk);
    }
  }
  return chunks;
};

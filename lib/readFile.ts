// Turns an attached file into plain text in the browser, so evidence quotes can be checked against it.
export async function readFile(file: File): Promise<string> {
  if (file.size > 5_000_000) throw new Error(`${file.name} is larger than 5 MB.`);
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const { extractText } = await import("unpdf");
    const { text } = await extractText(new Uint8Array(await file.arrayBuffer()), { mergePages: true });
    return text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  }
  if (/\.(txt|md|csv|eml)$/.test(name)) return file.text();
  throw new Error("Attach a PDF, Word (.docx), TXT, MD, CSV or EML file.");
}

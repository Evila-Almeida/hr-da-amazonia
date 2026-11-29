/* Confere se o começo do arquivo combina com a extensão. Não substitui antivírus. */
const zip = [[0x50, 0x4b, 0x03, 0x04]];
const jpeg = [[0xff, 0xd8, 0xff]];
const signatures: Record<string, number[][]> = {
  jpg: jpeg,
  jpeg,
  png: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  gif: [[0x47, 0x49, 0x46, 0x38, 0x37, 0x61], [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]],
  pdf: [[0x25, 0x50, 0x44, 0x46, 0x2d]],
  xls: [[0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]],
  // docx e xlsx são arquivos ZIP: isto não confere o que há dentro
  docx: zip,
  xlsx: zip,
};

export function matchesSignature(filename: string, content: Uint8Array) {
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  if (!Object.hasOwn(signatures, extension)) return false;
  return signatures[extension].some((signature) => signature.every((byte, i) => content[i] === byte));
}

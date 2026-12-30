/**
 * Villzone ERP - Automatic Code Format Generator Utility
 * Automatically converts entity Names (e.g. "Acme Chemicals", "Herbal Soap", "North Plant")
 * into clean, standard, uppercase default codes (e.g. "ACME-CHEM", "HERBAL-SOAP", "NORTH-PLANT"),
 * while allowing full user customization if edited.
 */

export function generateDefaultCode(name: string, prefix = ''): string {
  if (!name || !name.trim()) return '';

  // Clean special characters and extract uppercase words
  const cleanName = name
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, '')
    .trim();

  if (!cleanName) return '';

  // Split into words and create standard code format (max 3 words)
  const words = cleanName.split(/\s+/).filter(Boolean).slice(0, 3);
  let codeSnippet = '';

  if (words.length === 1) {
    codeSnippet = words[0].slice(0, 10);
  } else {
    codeSnippet = words.map((w) => w.slice(0, 6)).join('-');
  }

  return prefix ? `${prefix}-${codeSnippet}` : codeSnippet;
}

/**
 * Format custom code input to remain clean uppercase alphanumeric with hyphens
 */
export function formatCodeInput(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
}

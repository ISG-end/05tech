export const parseSpecs = specs => {
  if (!specs) return [];
  if (Array.isArray(specs)) return specs;

  try {
    const parsed = JSON.parse(specs);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed).map(([name, value]) => ({ name, value: String(value) }));
    }
  } catch {
    // multiline fallback below
  }

  return String(specs)
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [name, ...valueParts] = line.split(':');
      return valueParts.length
        ? { name: name.trim(), value: valueParts.join(':').trim() }
        : { name: 'Характеристика', value: line };
    });
};

export const specsToText = specs => parseSpecs(specs).map(item => `${item.name}: ${item.value}`).join('\n');

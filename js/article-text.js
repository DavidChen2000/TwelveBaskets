export function maskParentheticalText(text) {
  const characters = text.split('');
  const openings = new Map([['(', ')'], ['（', '）']]);
  const stack = [];

  for (let index = 0; index < characters.length; index += 1) {
    const closing = openings.get(characters[index]);
    if (closing) {
      stack.push({ index, closing });
      continue;
    }

    if (stack.at(-1)?.closing !== characters[index]) continue;
    const { index: start } = stack.pop();
    for (let maskedIndex = start; maskedIndex <= index; maskedIndex += 1) {
      characters[maskedIndex] = ' ';
    }
  }

  return characters.join('');
}

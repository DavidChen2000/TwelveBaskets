import { maskParentheticalText } from './article-text.js';

const SPOKEN_CHARACTERS_PER_MINUTE = 250;

export function getArticleReadingStats(article) {
  const paragraphs = article.paragraphs || [];
  const characterCount = Array.from(paragraphs.join('').replace(/\s/g, '')).length;
  const spokenCharacterCount = Array.from(
    paragraphs.map(maskParentheticalText).join('').replace(/\s/g, ''),
  ).length;

  return {
    characterCount,
    minutes: Math.max(1, Math.ceil(spokenCharacterCount / SPOKEN_CHARACTERS_PER_MINUTE)),
  };
}

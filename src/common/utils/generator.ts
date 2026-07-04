export enum CodeType {
  ALPHA = 'ALPHA',
  NUMERIC = 'NUMERIC',
  ALPHANUMERIC = 'ALPHANUMERIC',
}

const ALPHA_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMERIC_CHARACTERS = '0123456789';
const ALPHANUMERIC_CHARACTERS = ALPHA_CHARACTERS + NUMERIC_CHARACTERS;

const CHARACTER_SETS: Record<CodeType, string> = {
  [CodeType.ALPHA]: ALPHA_CHARACTERS,
  [CodeType.NUMERIC]: NUMERIC_CHARACTERS,
  [CodeType.ALPHANUMERIC]: ALPHANUMERIC_CHARACTERS,
};

function randomCode(length = 6, type = CodeType.ALPHANUMERIC): string {
  const characters = CHARACTER_SETS[type];

  let randomPart = '';

  for (let i = 0; i < length; i++) {
    const random = Math.floor(Math.random() * characters.length);
    randomPart += characters.charAt(random);
  }

  return `${randomPart}`;
}

export const generator = {
  randomCode,
};

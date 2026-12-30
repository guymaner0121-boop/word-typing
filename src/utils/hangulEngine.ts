import type { BackspaceMode, HangulLayout } from '../types/metro';

const HANGUL_BASE = 0xac00;
const HANGUL_END = 0xd7a3;

const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const JUNGSEONG = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
];

const JONGSEONG = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const COMPOUND_VOWEL_SPLIT: Record<string, [string, string]> = {
  ㅘ: ['ㅗ', 'ㅏ'],
  ㅙ: ['ㅗ', 'ㅐ'],
  ㅚ: ['ㅗ', 'ㅣ'],
  ㅝ: ['ㅜ', 'ㅓ'],
  ㅞ: ['ㅜ', 'ㅔ'],
  ㅟ: ['ㅜ', 'ㅣ'],
  ㅢ: ['ㅡ', 'ㅣ'],
};

const COMPOUND_VOWEL_JOIN: Record<string, string> = {
  'ㅗㅏ': 'ㅘ',
  'ㅗㅐ': 'ㅙ',
  'ㅗㅣ': 'ㅚ',
  'ㅜㅓ': 'ㅝ',
  'ㅜㅔ': 'ㅞ',
  'ㅜㅣ': 'ㅟ',
  'ㅡㅣ': 'ㅢ',
};

const COMPOUND_JONG_SPLIT: Record<string, [string, string]> = {
  ㄳ: ['ㄱ', 'ㅅ'],
  ㄵ: ['ㄴ', 'ㅈ'],
  ㄶ: ['ㄴ', 'ㅎ'],
  ㄺ: ['ㄹ', 'ㄱ'],
  ㄻ: ['ㄹ', 'ㅁ'],
  ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'],
  ㄾ: ['ㄹ', 'ㅌ'],
  ㄿ: ['ㄹ', 'ㅍ'],
  ㅀ: ['ㄹ', 'ㅎ'],
  ㅄ: ['ㅂ', 'ㅅ'],
};

const COMPOUND_JONG_JOIN: Record<string, string> = {
  'ㄱㅅ': 'ㄳ',
  'ㄴㅈ': 'ㄵ',
  'ㄴㅎ': 'ㄶ',
  'ㄹㄱ': 'ㄺ',
  'ㄹㅁ': 'ㄻ',
  'ㄹㅂ': 'ㄼ',
  'ㄹㅅ': 'ㄽ',
  'ㄹㅌ': 'ㄾ',
  'ㄹㅍ': 'ㄿ',
  'ㄹㅎ': 'ㅀ',
  'ㅂㅅ': 'ㅄ',
};

const TWO_BEOL_LOWER: Record<string, string> = {
  KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ',
  KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐ', KeyP: 'ㅔ',
  KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ',
  KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ',
  KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ',
  KeyN: 'ㅜ', KeyM: 'ㅡ',
};

const TWO_BEOL_SHIFT: Record<string, string> = {
  ...TWO_BEOL_LOWER,
  KeyQ: 'ㅃ', KeyW: 'ㅉ', KeyE: 'ㄸ', KeyR: 'ㄲ', KeyT: 'ㅆ',
  KeyO: 'ㅒ', KeyP: 'ㅖ',
};

// Simplified 3-beolsik 390 mapping for users who select 세벌식 in Settings
const THREE_BEOL_LOWER: Record<string, string> = {
  KeyQ: 'ㅅ', KeyW: 'ㄹ', KeyE: 'ㅕ', KeyR: 'ㅐ', KeyT: 'ㅓ',
  KeyY: 'ㄹ', KeyU: 'ㄷ', KeyI: 'ㅁ', KeyO: 'ㅊ', KeyP: 'ㅍ',
  KeyA: 'ㅇ', KeyS: 'ㄴ', KeyD: 'ㅣ', KeyF: 'ㅏ', KeyG: 'ㅡ',
  KeyH: 'ㄴ', KeyJ: 'ㅇ', KeyK: 'ㄱ', KeyL: 'ㅈ',
  KeyZ: 'ㅁ', KeyX: 'ㄱ', KeyC: 'ㅔ', KeyV: 'ㅗ', KeyB: 'ㅜ',
  KeyN: 'ㅅ', KeyM: 'ㅎ',
  Semicolon: 'ㅂ', Quote: 'ㅌ',
};

const THREE_BEOL_SHIFT: Record<string, string> = {
  ...THREE_BEOL_LOWER,
  KeyQ: 'ㅍ', KeyW: 'ㅌ', KeyE: 'ㅋ', KeyR: 'ㅒ', KeyT: 'ㅕ',
  KeyU: 'ㄸ', KeyK: 'ㄲ', KeyL: 'ㅉ', KeyN: 'ㅆ', Semicolon: 'ㅃ',
};

const VOWEL_SET = new Set(JUNGSEONG);

export function isHangulSyllable(ch: string): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= HANGUL_BASE && code <= HANGUL_END;
}

export function isVowel(ch: string): boolean {
  return VOWEL_SET.has(ch);
}

export function isConsonant(ch: string): boolean {
  return CHOSEONG.includes(ch) || JONGSEONG.includes(ch);
}

/**
 * Decomposes a single character into an array of primitive jamo keystrokes.
 * Example: '시' -> ['ㅅ','ㅣ'], '광' -> ['ㄱ','ㅗ','ㅏ','ㅇ'], '3' -> ['3']
 */
export function decomposeCharToKeystrokes(ch: string): string[] {
  if (!ch) return [];
  const code = ch.charCodeAt(0);
  if (code >= HANGUL_BASE && code <= HANGUL_END) {
    const offset = code - HANGUL_BASE;
    const cho = CHOSEONG[Math.floor(offset / 588)];
    const jung = JUNGSEONG[Math.floor((offset % 588) / 28)];
    const jong = JONGSEONG[offset % 28];

    const out: string[] = [cho];
    if (COMPOUND_VOWEL_SPLIT[jung]) {
      out.push(...COMPOUND_VOWEL_SPLIT[jung]);
    } else {
      out.push(jung);
    }
    if (jong) {
      if (COMPOUND_JONG_SPLIT[jong]) {
        out.push(...COMPOUND_JONG_SPLIT[jong]);
      } else {
        out.push(jong);
      }
    }
    return out;
  }
  if (COMPOUND_VOWEL_SPLIT[ch]) {
    return [...COMPOUND_VOWEL_SPLIT[ch]];
  }
  if (COMPOUND_JONG_SPLIT[ch]) {
    return [...COMPOUND_JONG_SPLIT[ch]];
  }
  return [ch];
}

export function decomposeStringToKeystrokes(str: string): string[] {
  const result: string[] = [];
  for (const ch of str) {
    result.push(...decomposeCharToKeystrokes(ch));
  }
  return result;
}

export function getChosungHint(word: string, revealLevel: 'full' | 'partial' | 'none' = 'full'): string {
  const chars = Array.from(word);
  return chars
    .map((ch, idx) => {
      if (revealLevel === 'none') return '○';
      if (revealLevel === 'partial' && idx % 2 === 1) return '○';
      const code = ch.charCodeAt(0);
      if (code >= HANGUL_BASE && code <= HANGUL_END) {
        return CHOSEONG[Math.floor((code - HANGUL_BASE) / 588)];
      }
      return ch;
    })
    .join('');
}

/**
 * Composes an array of primitive Hangul jamos & raw characters into standard Korean syllables.
 * Supports compound vowels, compound finals, and proper syllable splitting (도깨비불).
 */
export function composeHangulKeystrokes(strokes: string[]): string {
  const out: string[] = [];
  let cho = -1;
  let jung = -1;
  let jong = 0;

  const flush = () => {
    if (cho !== -1 && jung !== -1) {
      out.push(String.fromCharCode(HANGUL_BASE + cho * 588 + jung * 28 + jong));
    } else if (cho !== -1) {
      out.push(CHOSEONG[cho]);
    } else if (jung !== -1) {
      out.push(JUNGSEONG[jung]);
    }
    cho = -1;
    jung = -1;
    jong = 0;
  };

  for (const k of strokes) {
    if (isVowel(k)) {
      const vIdx = JUNGSEONG.indexOf(k);
      if (cho !== -1 && jung === -1) {
        jung = vIdx;
      } else if (cho !== -1 && jung !== -1 && jong === 0) {
        const combined = COMPOUND_VOWEL_JOIN[JUNGSEONG[jung] + k];
        if (combined) {
          jung = JUNGSEONG.indexOf(combined);
        } else {
          flush();
          jung = vIdx;
        }
      } else if (cho !== -1 && jung !== -1 && jong !== 0) {
        const jongChar = JONGSEONG[jong];
        const split = COMPOUND_JONG_SPLIT[jongChar];
        if (split) {
          jong = JONGSEONG.indexOf(split[0]);
          flush();
          cho = CHOSEONG.indexOf(split[1]);
          jung = vIdx;
        } else {
          const carryCho = CHOSEONG.indexOf(jongChar);
          if (carryCho !== -1) {
            jong = 0;
            flush();
            cho = carryCho;
            jung = vIdx;
          } else {
            flush();
            jung = vIdx;
          }
        }
      } else {
        flush();
        jung = vIdx;
      }
    } else if (isConsonant(k)) {
      const cIdx = CHOSEONG.indexOf(k);
      if (cho === -1 && jung === -1) {
        cho = cIdx;
      } else if (cho !== -1 && jung === -1) {
        flush();
        cho = cIdx;
      } else if (cho !== -1 && jung !== -1 && jong === 0) {
        const jIdx = JONGSEONG.indexOf(k);
        if (jIdx > 0) {
          jong = jIdx;
        } else {
          flush();
          cho = cIdx;
        }
      } else if (cho !== -1 && jung !== -1 && jong !== 0) {
        const combinedJong = COMPOUND_JONG_JOIN[JONGSEONG[jong] + k];
        if (combinedJong) {
          jong = JONGSEONG.indexOf(combinedJong);
        } else {
          flush();
          cho = cIdx;
        }
      } else {
        flush();
        cho = cIdx;
      }
    } else {
      flush();
      out.push(k);
    }
  }

  flush();
  return out.join('');
}

export function mapPhysicalKeyToKorean(
  code: string,
  shiftKey: boolean,
  layout: HangulLayout
): string | null {
  if (code.startsWith('Digit')) {
    return shiftKey ? null : code.slice(5);
  }
  if (code.startsWith('Numpad') && code.length === 7 && /\d/.test(code[6])) {
    return code[6];
  }
  const table =
    layout === '3beolsik'
      ? shiftKey
        ? THREE_BEOL_SHIFT
        : THREE_BEOL_LOWER
      : shiftKey
        ? TWO_BEOL_SHIFT
        : TWO_BEOL_LOWER;
  return table[code] ?? null;
}

export function applyBackspaceToStrokes(
  strokes: string[],
  mode: BackspaceMode
): string[] {
  if (strokes.length === 0) return strokes;
  if (mode === 'jamo') {
    return strokes.slice(0, -1);
  }
  // Syllable mode: drop all keystrokes belonging to the last composed character
  const composed = composeHangulKeystrokes(strokes);
  if (composed.length <= 1) return [];
  const trimmed = composed.slice(0, -1);
  return decomposeStringToKeystrokes(trimmed);
}

export interface JamoBarState {
  status: 'matched' | 'wrong' | 'pending';
}

export interface SyllableVisual {
  expected: string;
  typed: string;
  status: 'complete' | 'current' | 'pending' | 'error';
  hasError: boolean;
  jamos: JamoBarState[];
}

export interface TypingEvaluation {
  syllables: SyllableVisual[];
  isExactMatch: boolean;
  hasAnyError: boolean;
  matchedKeystrokes: number;
  totalKeystrokes: number;
}

/**
 * Evaluates current keystrokes against the expected station name at per-syllable and per-jamo granularity.
 * Handles Korean 도깨비불 (valid carry-over consonants) cleanly without false-positive red flashes.
 */
export function evaluateKoreanTyping(
  target: string,
  typedStrokes: string[]
): TypingEvaluation {
  const targetChars = Array.from(target);
  const perCharTargetStrokes = targetChars.map((ch) => decomposeCharToKeystrokes(ch));
  const totalKeystrokes = perCharTargetStrokes.reduce((acc, arr) => acc + arr.length, 0);
  const composedTyped = composeHangulKeystrokes(typedStrokes);

  const syllables: SyllableVisual[] = [];
  let cursor = 0;
  let matchedKeystrokes = 0;
  let hasAnyError = false;
  let foundActive = false;

  for (let i = 0; i < targetChars.length; i++) {
    const expStrokes = perCharTargetStrokes[i];
    const jamos: JamoBarState[] = [];
    let charMatched = 0;
    let charWrong = false;
    let charTouched = false;

    for (let j = 0; j < expStrokes.length; j++) {
      const strokeIndex = cursor + j;
      if (strokeIndex < typedStrokes.length) {
        charTouched = true;
        if (typedStrokes[strokeIndex] === expStrokes[j]) {
          jamos.push({ status: 'matched' });
          charMatched++;
          matchedKeystrokes++;
        } else {
          jamos.push({ status: 'wrong' });
          charWrong = true;
          hasAnyError = true;
        }
      } else {
        jamos.push({ status: 'pending' });
      }
    }

    const sliceTyped = typedStrokes.slice(cursor, Math.min(typedStrokes.length, cursor + expStrokes.length));
    const displayedTyped = sliceTyped.length > 0 ? composeHangulKeystrokes(sliceTyped) : '';

    let status: SyllableVisual['status'] = 'pending';
    if (charWrong) {
      status = 'error';
      if (!foundActive) foundActive = true;
    } else if (charMatched === expStrokes.length) {
      status = 'complete';
    } else if (charTouched || !foundActive) {
      status = 'current';
      foundActive = true;
    }

    syllables.push({
      expected: targetChars[i],
      typed: displayedTyped,
      status,
      hasError: charWrong,
      jamos,
    });

    cursor += expStrokes.length;
  }

  // Extra trailing strokes beyond target length count as error on the last syllable
  if (typedStrokes.length > totalKeystrokes && syllables.length > 0) {
    hasAnyError = true;
    const last = syllables[syllables.length - 1];
    last.hasError = true;
    last.status = 'error';
  }

  const isExactMatch =
    composedTyped === target ||
    (!hasAnyError && typedStrokes.length === totalKeystrokes && matchedKeystrokes === totalKeystrokes);

  return {
    syllables,
    isExactMatch,
    hasAnyError,
    matchedKeystrokes,
    totalKeystrokes,
  };
}

/**
 * Evaluates English station typing (case-insensitive matching for smooth gameplay).
 */
export function evaluateEnglishTyping(
  target: string,
  typedChars: string[]
): TypingEvaluation {
  const targetChars = Array.from(target);
  const syllables: SyllableVisual[] = [];
  let matched = 0;
  let hasAnyError = false;
  let foundActive = false;

  for (let i = 0; i < targetChars.length; i++) {
    const exp = targetChars[i];
    const got = typedChars[i];
    if (got !== undefined) {
      const ok = got.toLowerCase() === exp.toLowerCase();
      if (ok) {
        matched++;
        syllables.push({
          expected: exp,
          typed: got,
          status: 'complete',
          hasError: false,
          jamos: [{ status: 'matched' }],
        });
      } else {
        hasAnyError = true;
        foundActive = true;
        syllables.push({
          expected: exp,
          typed: got,
          status: 'error',
          hasError: true,
          jamos: [{ status: 'wrong' }],
        });
      }
    } else {
      const isCur = !foundActive;
      if (isCur) foundActive = true;
      syllables.push({
        expected: exp,
        typed: '',
        status: isCur ? 'current' : 'pending',
        hasError: false,
        jamos: [{ status: 'pending' }],
      });
    }
  }

  if (typedChars.length > targetChars.length && syllables.length > 0) {
    hasAnyError = true;
    syllables[syllables.length - 1].hasError = true;
    syllables[syllables.length - 1].status = 'error';
  }

  const isExactMatch = !hasAnyError && typedChars.length === targetChars.length && matched === targetChars.length;

  return {
    syllables,
    isExactMatch,
    hasAnyError,
    matchedKeystrokes: matched,
    totalKeystrokes: targetChars.length,
  };
}

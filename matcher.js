/* matcher.js — turns whatever the player typed into one comparable form.
 *
 * "歯を磨きます", "はをみがきます" and "ha o migakimasu" all become
 * "はおみがきます", so each lesson only needs ONE pattern per answer.
 * This is plain rule-based code. There is no AI model at runtime.
 */
(function (root) {
  'use strict';

  // 1) Kanji used in the game -> reading. Longer words are replaced first.
  const KANJI = {
    'お母さん': 'おかあさん', 'お父さん': 'おとうさん', 'お兄さん': 'おにいさん', 'お姉さん': 'おねえさん',
    '朝ご飯': 'あさごはん', '朝ごはん': 'あさごはん', '朝御飯': 'あさごはん', '朝食': 'ちょうしょく',
    'ご飯': 'ごはん', '会社員': 'かいしゃいん', '看護師': 'かんごし', '大学生': 'だいがくせい',
    '学生': 'がくせい', '先生': 'せんせい', '教師': 'きょうし', '仕事': 'しごと', '電車': 'でんしゃ',
    '番線': 'ばんせん', '大丈夫': 'だいじょうぶ', '飲み物': 'のみもの', '人参': 'にんじん',
    '緑町': 'みどりまち', '元気': 'げんき', '今日': 'きょう', '下さい': 'ください', '御願い': 'おねがい',
    'お願い': 'おねがい', '有難う': 'ありがとう', 'お早う': 'おはよう', 'お休み': 'おやすみ',
    '歯': 'は', '磨': 'みが', '作': 'つく', '食': 'た', '飲': 'の', '顔': 'かお', '洗': 'あら',
    '犬': 'いぬ', '猫': 'ねこ', '兎': 'うさぎ', '餌': 'えさ', '水': 'みず', '魚': 'さかな', '肉': 'にく',
    '乗': 'の', '青': 'あお', '緑': 'みどり', '二': 'に', '母': 'はは', '父': 'ちち', '兄': 'あに',
    '姉': 'あね', '妹': 'いもうと', '弟': 'おとうと', '何': 'なに', '茶': 'ちゃ', '何で': 'なんで', '何の': 'なんの', '行': 'い'
  };
  const KANJI_KEYS = Object.keys(KANJI).sort((a, b) => b.length - a.length);

  // 2) Romaji -> hiragana table.
  const ROMAJI = {};
  const rows = {
    '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの',
    h: 'はひふへほ', m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ',
    d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ'
  };
  Object.keys(rows).forEach(c => 'aiueo'.split('').forEach((v, i) => { ROMAJI[c + v] = rows[c][i]; }));
  Object.assign(ROMAJI, {
    ya: 'や', yu: 'ゆ', yo: 'よ', wa: 'わ', wo: 'を', shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ'
  });
  const small = { a: 'ゃ', u: 'ゅ', o: 'ょ' };
  [['ky', 'き'], ['sh', 'し'], ['sy', 'し'], ['ch', 'ち'], ['ty', 'ち'], ['ny', 'に'], ['hy', 'ひ'], ['my', 'み'],
   ['ry', 'り'], ['gy', 'ぎ'], ['j', 'じ'], ['jy', 'じ'], ['by', 'び'], ['py', 'ぴ']]
    .forEach(([c, kana]) => Object.keys(small).forEach(v => { ROMAJI[c + v] = kana + small[v]; }));

  function romajiToKana(text) {
    let out = '';
    let i = 0;
    while (i < text.length) {
      const c = text[i];
      const next = text[i + 1] || '';
      if (c === 'n' && !/[aiueoy]/.test(next)) {          // ん ("n", "n'", or IME-style "nn")
        out += 'ん';
        i += (next === "'" || (next === 'n' && !/[aiueoy]/.test(text[i + 2] || ''))) ? 2 : 1;
        continue;
      }
      if (/[bcdfghjkmprstz]/.test(c) && (c === next || (c === 't' && next === 'c'))) { // small っ
        out += 'っ'; i += 1; continue;
      }
      let found = false;
      for (let len = 3; len > 0; len--) {
        const part = text.substr(i, len);
        if (Object.prototype.hasOwnProperty.call(ROMAJI, part)) {
          out += ROMAJI[part]; i += len; found = true; break;
        }
      }
      if (!found) { out += c; i += 1; }
    }
    return out;
  }

  /** Any input -> hiragana without spaces or punctuation. */
  function normalize(input) {
    let s = String(input || '').normalize('NFKC').toLowerCase();
    s = s.replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu')
         .replace(/[ēê]/g, 'ee').replace(/[ōô]/g, 'ou').replace(/’/g, "'");
    KANJI_KEYS.forEach(k => { s = s.split(k).join(KANJI[k]); });
    s = s.replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60)); // katakana
    s = romajiToKana(s);  // before removing spaces, so "gohan o" is not read as "gohano"
    s = s.replace(/[\s、。，．,.!?！？「」『』"“”\-〜~…・']/g, '');
    s = s.replace(/を/g, 'お');   // particle を sounds like "o"
    return s;
  }

  /* Words we can recognise inside a wrong answer, so feedback can say
     what the player actually communicated. */
  const GLOSSARY = [
    ['おはよう', 'good morning'], ['おやすみ', 'good night'], ['こんにちは', 'hello'], ['ありがとう', 'thank you'],
    ['すみません', 'excuse me'], ['いただきます', 'the before-eating phrase'], ['ごちそうさま', 'the after-eating phrase'],
    ['あさごはん', 'breakfast'], ['みがき', 'brush / polish'], ['つくり', 'make'], ['たべ', 'eat'], ['あらい', 'wash'],
    ['いぬ', 'dog'], ['ねこ', 'cat'], ['うさぎ', 'rabbit'], ['みず', 'water'], ['さかな', 'fish'], ['にんじん', 'carrot'],
    ['でんしゃ', 'train'], ['おかあさん', "(someone's) mother"], ['おとうさん', "(someone's) father"],
    ['おにいさん', "(someone's) older brother"], ['おねえさん', "(someone's) older sister"],
    ['いもうと', 'younger sister'], ['はは', 'my mother'], ['ちち', 'my father'], ['あに', 'my older brother'],
    ['あね', 'my older sister'], ['かんごし', 'nurse'], ['せんせい', 'teacher'], ['がくせい', 'student'],
    ['かいしゃいん', 'company employee'], ['らめん', 'ramen'], ['らあめん', 'ramen'], ['おにぎり', 'rice ball'],
    ['おちゃ', 'tea']
  ];

  /** Judge one answer against a turn. Returns {verdict, message, option}. */
  function judge(input, turn) {
    const text = normalize(input);
    const test = re => new RegExp('^(?:' + re + ')$').test(text);
    if (!text) return { verdict: 'empty', message: 'Type something, or tap one of the phrases.' };

    const option = turn.accept.find(a => test(a.re));
    if (option) return { verdict: 'correct', message: option.msg, option, text };

    const near = (turn.partial || []).find(p => test(p.re));
    if (near) return { verdict: 'partial', message: near.msg, text };

    const miss = (turn.wrong || []).find(p => test(p.re));
    if (miss) return { verdict: 'incorrect', message: miss.msg, text };

    if (/[a-z]{2,}/.test(text)) {
      return { verdict: 'incorrect', text,
        message: 'I could not read that as Japanese or romaji. It may be English or a typo. Check the spelling, or open the hint.' };
    }
    const heard = [];
    let rest = text;
    GLOSSARY.forEach(([kana, en]) => {
      if (rest.includes(kana)) { heard.push('“' + en + '”'); rest = rest.split(kana).join('|'); }
    });
    const said = heard.length
      ? 'I understood ' + heard.join(' and ') + ', but that does not answer this one yet.'
      : 'I did not recognise that phrase here.';
    return { verdict: 'incorrect', message: said + ' ' + turn.nudge, text };
  }

  const api = { normalize, judge, romajiToKana };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Matcher = api;
})(typeof window !== 'undefined' ? window : globalThis);

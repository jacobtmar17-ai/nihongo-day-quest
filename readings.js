/* readings.js — romaji added after Japanese that appears inside English
 * feedback, hints and task text (hidden when romaji is turned off). */
(function (root) {
  'use strict';
  const R = {
    'おはようございます': 'ohayou gozaimasu', 'おはよう': 'ohayou', 'おやすみなさい': 'oyasumi nasai', 'おやすみ': 'oyasumi',
    'はをみがきます': 'ha o migakimasu', 'はを': 'ha o', 'は': 'ha', 'を': 'o', 'みがきます': 'migakimasu', 'みがく': 'migaku',
    'たべます': 'tabemasu', 'あさごはんを': 'asagohan o', 'あさごはん': 'asagohan', 'つくります': 'tsukurimasu',
    'いただきます': 'itadakimasu', 'ございます': 'gozaimasu', 'みずをあげます': 'mizu o agemasu',
    'いぬに みずを あげます': 'inu ni mizu o agemasu', 'みず': 'mizu', 'さかなを あげます': 'sakana o agemasu', 'さかな': 'sakana',
    'にんじんを あげます': 'ninjin o agemasu', 'うさぎに にんじんを あげます': 'usagi ni ninjin o agemasu',
    'うさぎに': 'usagi ni', 'うさぎ': 'usagi', 'にんじん': 'ninjin', 'をあげます': 'o agemasu', 'あげます': 'agemasu',
    'あげました': 'agemashita', 'いぬに': 'inu ni', 'ねこに': 'neko ni', 'に': 'ni',
    'どのでんしゃですか': 'dono densha desu ka', 'どの でんしゃ': 'dono densha', 'どの': 'dono', 'でんしゃ': 'densha',
    'のれば いいですか': 'noreba ii desu ka', 'にばんせん': 'niban-sen', 'あおい': 'aoi',
    'ありがとうございます': 'arigatou gozaimasu', 'げんき': 'genki', 'はい、げんきです': 'hai, genki desu',
    'おとうさん': 'otousan', 'おにいさん': 'oniisan', 'おねえさん': 'oneesan', 'いもうとさん': 'imoutosan',
    'おかあさん': 'okaasan', 'ちち': 'chichi', 'あに': 'ani', 'いもうと': 'imouto', 'はは': 'haha', 'あね': 'ane',
    'あねは': 'ane wa', 'です': 'desu', 'かんごし': 'kangoshi', 'おにいさんの': 'oniisan no',
    'おしごとはなんですか': 'oshigoto wa nan desu ka', 'のおしごとはなんですか': 'no oshigoto wa nan desu ka',
    'の おしごとは なんですか': 'no oshigoto wa nan desu ka', 'また': 'mata', 'またね': 'mata ne',
    'これ': 'kore', 'これをおねがいします': 'kore o onegaishimasu', 'をおねがいします': 'o onegaishimasu',
    'お水をおねがいします': 'omizu o onegaishimasu', 'お水を おねがいします': 'omizu o onegaishimasu',
    'いいえ、だいじょうぶです': 'iie, daijoubu desu', 'おちゃ': 'ocha', 'おみず': 'omizu',
    'みずを あげます': 'mizu o agemasu', 'を あげます': 'o agemasu', 'すみません': 'sumimasen',
    'を おねがいします': 'o onegaishimasu', 'これを': 'kore o',
    'お父さん': 'otousan', 'お兄さん': 'oniisan', '妹さん': 'imoutosan', 'お姉さん': 'oneesan'
  };
  // A run of Japanese, allowing spaces and 、 inside it.
  const RUN = /[ぁ-んァ-ヶー一-龠](?:[ぁ-んァ-ヶー一-龠、 ]*[ぁ-んァ-ヶー一-龠])?/g;
  const api = {
    table: R, RUN,
    annotate: html => html.replace(RUN, m => R[m] ? `${m}<span class="romaji"> (${R[m]})</span>` : m)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Readings = api;
})(typeof window !== 'undefined' ? window : globalThis);

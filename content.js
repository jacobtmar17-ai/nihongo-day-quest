/* content.js — every word, line of dialogue, choice and feedback message.
 * Edit this file to change the lessons; no other file needs to change.
 *
 * {漢字|かんじ} shows small furigana above the kanji.
 * `re` patterns are matched against the NORMALISED answer (see matcher.js):
 * hiragana only, no spaces/punctuation, and を written as お.
 */
(function (root) {
  'use strict';

  const P = (jp, romaji, en) => ({ jp, romaji, en });
  // A suggested phrase. `expect` documents (and tests) how it should be judged.
  const C = (jp, romaji, expect) => ({ jp, romaji, expect: expect || 'correct' });

  const END = '(?:よ|ね)?';                 // optional sentence endings
  const DESU = '(?:です)?' + END;
  const YES = '(?:はい)?';
  const PLEASE = '(?:おねがいします|おねがい|ください)';
  const PLATFORM = '(?:にばんせん|2ばんせん|にばん|2ばん)';
  const BLUE = '(?:あおいでんしゃ|あおのでんしゃ|あおい|あお)';

  const SCENES = [
    /* ---------------------------------------------------------------- 1 */
    {
      id: 'morning', title: 'Morning at home', icon: '1',
      goal: 'Get ready for the day: greet Mochi, brush your teeth and make breakfast.',
      words: [
        P('おはよう', 'ohayou', 'good morning'),
        P('{歯|は}を{磨|みが}きます', 'ha o migakimasu', 'I brush my teeth'),
        P('{朝|あさ}ごはんを{作|つく}ります', 'asagohan o tsukurimasu', 'I make breakfast'),
        P('いただきます', 'itadakimasu', 'said before eating')
      ],
      turns: [
        {
          id: 'm1', speaker: 'Mochi', task: 'Say good morning to Mochi.',
          line: P('…おはよう？', '…ohayou?', '…Good morning?'),
          hint: 'A morning greeting. With friends and pets, the short form is fine.',
          model: P('おはよう', 'ohayou', 'Good morning'),
          nudge: 'Try a morning greeting.',
          choices: [C('おはよう', 'ohayou'), C('おやすみ', 'oyasumi', 'incorrect'), C('ありがとう', 'arigatou', 'incorrect')],
          accept: [{ re: 'おはよう?(?:ございます)?(?:もち)?' + END, msg: 'You wished Mochi a good morning. おはようございます is the polite version.',
            reply: P('おはよう！', 'ohayou!', 'Good morning!') }],
          wrong: [
            { re: 'おやすみ(?:なさい)?', msg: 'That means “good night”. It is morning now, so try おはよう.' },
            { re: 'こんにちは|こんにちわ', msg: 'That is “hello / good afternoon”. In the morning, use おはよう.' }
          ]
        },
        {
          id: 'm2', speaker: 'Mochi', task: 'Tell Mochi that you are going to brush your teeth.', effect: 'brush',
          line: P('なにをしますか？', 'nani o shimasu ka?', 'What are you going to do?'),
          hint: '“teeth” は (ha) + を (o) + “brush” みがきます (migakimasu).',
          model: P('{歯|は}を{磨|みが}きます', 'ha o migakimasu', 'I brush my teeth'),
          nudge: 'Say “I brush my teeth”: teeth, then を, then brush.',
          choices: [C('{歯|は}を{磨|みが}きます', 'ha o migakimasu'), C('{顔|かお}を{洗|あら}います', 'kao o araimasu', 'incorrect'), C('{歯|は}を{食|た}べます', 'ha o tabemasu', 'incorrect')],
          accept: [
            { re: YES + '(?:わたしは)?はお?みがきます' + END, msg: 'You said “I brush my teeth”, politely and clearly.', reply: P('ぴかぴか！', 'pikapika!', 'Sparkly!') },
            { re: 'はお?みがく' + END, msg: 'Correct! みがく is the casual form; みがきます is the polite one.', reply: P('ぴかぴか！', 'pikapika!', 'Sparkly!') }
          ],
          partial: [
            { re: 'はお?|はぶらし', msg: 'You named the teeth (or toothbrush). Add the action: はをみがきます.' },
            { re: 'みがきます', msg: 'You said “I brush/polish”, but not what. Start with はを.' },
            { re: 'はお?あらいます', msg: 'You said “I wash my teeth”. Japanese uses みがきます (polish) for teeth.' }
          ],
          wrong: [
            { re: 'かおお?あらいます', msg: 'You said “I wash my face”. Good sentence, but the task is teeth: はをみがきます.' },
            { re: 'はお?たべます', msg: 'You said “I eat teeth”! Swap たべます for みがきます.' }
          ]
        },
        {
          id: 'm3', speaker: 'Mochi', task: 'Tell Mochi that you will make breakfast.', effect: 'breakfast',
          line: P('おなかがすきました…', 'onaka ga sukimashita…', 'I am hungry…'),
          hint: '“breakfast” あさごはん (asagohan) + を + “make” つくります (tsukurimasu).',
          model: P('{朝|あさ}ごはんを{作|つく}ります', 'asagohan o tsukurimasu', 'I make breakfast'),
          nudge: 'Say “I make breakfast”.',
          choices: [C('{朝|あさ}ごはんを{作|つく}ります', 'asagohan o tsukurimasu'), C('{朝|あさ}ごはんを{食|た}べます', 'asagohan o tabemasu', 'partial'), C('{歯|は}を{磨|みが}きます', 'ha o migakimasu', 'incorrect')],
          accept: [
            { re: YES + '(?:じゃあ?)?(?:わたしは)?(?:あさごはん|ちょうしょく|ごはん)お?つくります' + END, msg: 'You said you will make a meal. Mochi is delighted.', reply: P('やった！', 'yatta!', 'Yay!') },
            { re: '(?:あさごはん|ごはん)お?つくる' + END, msg: 'Correct, in the casual form. The polite form is つくります.', reply: P('やった！', 'yatta!', 'Yay!') }
          ],
          partial: [
            { re: '(?:あさごはん|ごはん)お?たべ(?:ます|る)', msg: 'You said “I eat breakfast”. Nothing is cooked yet! Use つくります (make).' },
            { re: 'あさごはんお?|ごはんお?', msg: 'You named the food. Add the action: つくります.' },
            { re: 'つくります', msg: 'You said “I make”, but not what. Start with あさごはんを.' }
          ]
        },
        {
          id: 'm4', speaker: 'Mochi', task: 'Breakfast is ready. What do you say before eating?', effect: 'eat',
          line: P('できました！', 'dekimashita!', 'It is ready!'),
          hint: 'A set phrase said just before a meal.',
          model: P('いただきます', 'itadakimasu', 'said before eating'),
          nudge: 'Use the phrase said before a meal.',
          choices: [C('いただきます', 'itadakimasu'), C('ごちそうさまでした', 'gochisousama deshita', 'incorrect'), C('すみません', 'sumimasen', 'incorrect')],
          accept: [{ re: 'いただきます', msg: 'Perfect. いただきます shows thanks for the food before you eat.', reply: P('いただきます！', 'itadakimasu!', 'Let’s eat!') }],
          wrong: [{ re: 'ごちそうさま(?:でした)?', msg: 'That is for AFTER a meal. Before eating, say いただきます.' }]
        }
      ]
    },

    /* ---------------------------------------------------------------- 2 */
    {
      id: 'neighbor', title: 'Helping Tanaka-san', icon: '2',
      goal: 'Work out what each animal needs, then tell Tanaka-san what you did.',
      words: [
        P('{犬|いぬ}・{猫|ねこ}・うさぎ', 'inu · neko · usagi', 'dog · cat · rabbit'),
        P('{水|みず}・{魚|さかな}・にんじん', 'mizu · sakana · ninjin', 'water · fish · carrot'),
        P('あげます', 'agemasu', 'I give'),
        P('あげました', 'agemashita', 'I gave')
      ],
      turns: [
        {
          id: 'n1', speaker: 'Tanaka-san', task: 'Greet your neighbor politely. (You practised this greeting at home.)',
          line: P('あ、いらっしゃい！ いい{朝|あさ}ですね。', 'a, irasshai! ii asa desu ne.', 'Oh, welcome! Lovely morning, isn’t it?'),
          hint: 'The polite form of the good-morning greeting adds ございます.',
          model: P('おはようございます', 'ohayou gozaimasu', 'Good morning (polite)'),
          nudge: 'Try the polite morning greeting.',
          choices: [C('おはようございます', 'ohayou gozaimasu'), C('おはよう', 'ohayou', 'partial'), C('おやすみなさい', 'oyasumi nasai', 'incorrect')],
          accept: [{ re: 'おはよう?ございます' + END, msg: 'A polite good morning, just right for a neighbor.', reply: P('おはようございます！', 'ohayou gozaimasu!', 'Good morning!') }],
          partial: [{ re: 'おはよう?', msg: 'You said a casual “morning!”. With a neighbor, add ございます.' }],
          wrong: [{ re: 'おやすみ(?:なさい)?', msg: 'That means “good night”. Try おはようございます.' }]
        },
        {
          id: 'n2', speaker: 'Tanaka-san', task: 'The dog’s bowl is empty and dry. Give the dog what it needs.', effect: 'dog',
          line: P('{犬|いぬ}に なにを あげますか？', 'inu ni nani o agemasu ka?', 'What will you give the dog?'),
          hint: 'The dog is thirsty. “water” is みず (mizu). “I give water” is みずをあげます.',
          model: P('{水|みず}をあげます', 'mizu o agemasu', 'I will give water'),
          nudge: 'Look at the empty bowl: the dog is thirsty.',
          choices: [C('{水|みず}をあげます', 'mizu o agemasu'), C('{魚|さかな}をあげます', 'sakana o agemasu', 'incorrect'), C('にんじんをあげます', 'ninjin o agemasu', 'incorrect')],
          accept: [{ re: YES + '(?:いぬに)?(?:お)?みず(?:お(?:あげます|やります)?)?' + DESU, msg: 'You offered the dog water. Full sentence: いぬに みずを あげます.', reply: P('ありがとう！{犬|いぬ}が よろこんでいます。', 'arigatou! inu ga yorokonde imasu.', 'Thank you! The dog is happy.') }],
          partial: [{ re: '(?:いぬに)?あげます', msg: 'You said “I will give”. Say what: みずを あげます.' }],
          wrong: [{ re: '(?:いぬに)?(?:さかな|にんじん)(?:お(?:あげます)?)?' + DESU, msg: 'You offered food, but the dog’s problem is the dry bowl. It needs みず (water).' }]
        },
        {
          id: 'n3', speaker: 'Tanaka-san', task: 'The cat is staring at a fish. Give the cat what it wants.', effect: 'cat',
          line: P('{猫|ねこ}は なにが ほしいかな？', 'neko wa nani ga hoshii kana?', 'What does the cat want, I wonder?'),
          hint: '“fish” is さかな (sakana).',
          model: P('{魚|さかな}をあげます', 'sakana o agemasu', 'I will give fish'),
          nudge: 'Look where the cat is looking.',
          choices: [C('にんじんをあげます', 'ninjin o agemasu', 'incorrect'), C('{魚|さかな}をあげます', 'sakana o agemasu'), C('{水|みず}をあげます', 'mizu o agemasu', 'incorrect')],
          accept: [{ re: YES + '(?:ねこ(?:は|わ|に))?さかな(?:お(?:あげます|やります)?|がほしい(?:です)?)?' + DESU, msg: 'You chose fish for the cat. Nicely spotted.', reply: P('にゃあ！', 'nyaa!', 'Meow!') }],
          partial: [{ re: '(?:ねこに)?あげます', msg: 'You said “I will give”. Say what: さかなを あげます.' }],
          wrong: [{ re: '(?:ねこ(?:に|は|わ))?(?:お?みず|にんじん)(?:お(?:あげます)?)?' + DESU, msg: 'The cat already has water and has no interest in carrots. It wants さかな (fish).' }]
        },
        {
          id: 'n4', speaker: 'Tanaka-san', task: 'The rabbit is sniffing near the vegetable patch. Name the animal AND give it food.', effect: 'rabbit',
          line: P('この{子|こ}は だれ？ なにを あげる？', 'kono ko wa dare? nani o ageru?', 'Who is this little one? What will you give?'),
          hint: 'rabbit うさぎ + に (to) + carrot にんじん + を あげます.',
          model: P('うさぎに にんじんを あげます', 'usagi ni ninjin o agemasu', 'I will give the rabbit a carrot'),
          nudge: 'Use うさぎに, then the food, then をあげます.',
          choices: [C('うさぎに にんじんを あげます', 'usagi ni ninjin o agemasu'), C('にんじんを あげます', 'ninjin o agemasu', 'partial'), C('{猫|ねこ}に {魚|さかな}を あげます', 'neko ni sakana o agemasu', 'incorrect')],
          accept: [{ re: YES + 'うさぎに(?:は|わ)?にんじんお(?:あげます|あげる|やります)' + END, msg: 'A full sentence: who, what, and the action. Excellent.', reply: P('もぐもぐ。', 'mogumogu.', 'Munch munch.') }],
          partial: [
            { re: 'にんじん(?:お(?:あげます|あげる)?)?' + DESU, msg: 'The carrot is right. Now say who gets it: うさぎに にんじんを あげます.' },
            { re: 'うさぎ(?:に|です)?', msg: 'Yes, it is a rabbit (うさぎ). Now add にんじんを あげます.' },
            { re: 'にんじんおうさぎに(?:あげます)?', msg: 'Understood! Just add あげます at the end: うさぎに にんじんを あげます.' }
          ]
        },
        {
          id: 'n5', speaker: 'Tanaka-san', task: 'Report ONE thing you did. Use the past form, あげました.', effect: 'report',
          line: P('おわりましたか？ なにを しましたか？', 'owarimashita ka? nani o shimashita ka?', 'All done? What did you do?'),
          hint: 'Change あげます (give) to あげました (gave). Pick any animal you helped.',
          model: P('{犬|いぬ}に {水|みず}を あげました', 'inu ni mizu o agemashita', 'I gave the dog water'),
          nudge: 'Try: animal に + thing を + あげました.',
          choices: [C('{犬|いぬ}に {水|みず}を あげました', 'inu ni mizu o agemashita'), C('うさぎに にんじんを あげました', 'usagi ni ninjin o agemashita'), C('{猫|ねこ}に {魚|さかな}を あげます', 'neko ni sakana o agemasu', 'partial')],
          accept: [
            { re: YES + '(?:いぬに(?:お)?みず|ねこにさかな|うさぎににんじん)お(?:あげ|やり)ました' + END, msg: 'Great report, in the past tense.', reply: P('たすかりました。ありがとう！', 'tasukarimashita. arigatou!', 'That was a big help. Thank you!') },
            { re: '(?:いぬにみず|ねこにさかな|うさぎににんじん).*(?:と|そして)?(?:いぬにみず|ねこにさかな|うさぎににんじん)お(?:あげ|やり)ました', msg: 'Wow, you reported more than one. Very thorough.', reply: P('たすかりました。ありがとう！', 'tasukarimashita. arigatou!', 'That was a big help. Thank you!') }
          ],
          partial: [
            { re: '(?:いぬにみず|ねこにさかな|うさぎににんじん)お(?:あげます|あげる)', msg: 'You said what you WILL do. It is finished now, so use あげました.' },
            { re: '(?:(?:お)?みず|さかな|にんじん)おあげました', msg: 'You said what you gave. Add who got it: いぬに, ねこに or うさぎに.' }
          ],
          wrong: [{ re: '(?:いぬに(?:さかな|にんじん)|ねこに(?:みず|にんじん)|うさぎに(?:みず|さかな))おあげ(?:ました|ます)', msg: 'The grammar works, but that is not what happened. Dog: みず, cat: さかな, rabbit: にんじん.' }]
        }
      ]
    },

    /* ---------------------------------------------------------------- 3 */
    {
      id: 'station', title: 'At the train station', icon: '3',
      goal: 'Find the train to Midori-machi (みどりまち) and understand the answer.',
      words: [
        P('すみません', 'sumimasen', 'excuse me'),
        P('どの{電車|でんしゃ}', 'dono densha', 'which train'),
        P('{二番線|にばんせん}', 'niban-sen', 'platform 2'),
        P('{青|あお}い', 'aoi', 'blue')
      ],
      turns: [
        {
          id: 's1', speaker: 'Station worker', task: 'Ask which train you should take.',
          line: P('こんにちは。どうしましたか？', 'konnichiwa. dou shimashita ka?', 'Hello. How can I help?'),
          hint: '“which train” どの でんしゃ + に + “should I take?” のれば いいですか. Starting with すみません is polite.',
          model: P('すみません、どの{電車|でんしゃ}に {乗|の}れば いいですか？', 'sumimasen, dono densha ni noreba ii desu ka?', 'Excuse me, which train should I take?'),
          nudge: 'Ask with どの でんしゃ (which train).',
          choices: [C('どの{電車|でんしゃ}に {乗|の}れば いいですか？', 'dono densha ni noreba ii desu ka?'), C('すみません、みどりまちは どの{電車|でんしゃ}ですか？', 'sumimasen, midorimachi wa dono densha desu ka?'), C('これを おねがいします', 'kore o onegaishimasu', 'incorrect')],
          accept: [
            { re: '(?:すみません)?(?:みどりまち(?:まで|に|へ|え)(?:いきたいんです(?:が|けど))?)?どのでんしゃに?のれば(?:いい(?:です)?(?:か)?)', msg: 'You asked which train to take. A very useful sentence anywhere in Japan.' },
            { re: '(?:すみません)?(?:みどりまち(?:は|わ|まで(?:は|わ)?|いき(?:は|わ)?))?どのでんしゃですか', msg: 'Short and natural: “Which train is it?”' },
            { re: '(?:すみません)?みどりまち(?:に|へ|え|まで)(?:は|わ)?どのでんしゃ(?:ですか|にのりますか)', msg: 'You asked which train goes to Midori-machi. Good.' }
          ],
          partial: [
            { re: '(?:すみません)?(?:どの)?でんしゃ(?:ですか)?', msg: 'You asked about a train. Add どの (which): どのでんしゃですか.' },
            { re: '(?:すみません)?みどりまち(?:ですか)?', msg: 'You named where you are going. Now ask: どのでんしゃですか.' },
            { re: 'すみません', msg: 'You got their attention politely. Now ask your question.' }
          ]
        },
        {
          id: 's2', speaker: 'Station worker', task: 'Listen to the answer, then say which train or platform you will take.', effect: 'trains',
          line: P('みどりまちですね。{二番線|にばんせん}の {青|あお}い {電車|でんしゃ}です。', 'midorimachi desu ne. niban-sen no aoi densha desu.', 'Midori-machi? It is the blue train on platform 2.'),
          hideEnglish: true,
          hint: 'Listen for a number (に = 2) and a colour (あおい = blue).',
          model: P('{二番線|にばんせん}ですね', 'niban-sen desu ne', 'Platform 2, right?'),
          nudge: 'Which number and colour did you hear?',
          choices: [C('{一番線|いちばんせん}ですね', 'ichiban-sen desu ne', 'incorrect'), C('{二番線|にばんせん}ですね', 'niban-sen desu ne'), C('オレンジの {電車|でんしゃ}ですね', 'orenji no densha desu ne', 'incorrect')],
          accept: [{ re: YES + '(?:' + PLATFORM + '(?:の)?(?:' + BLUE + ')?|' + BLUE + ')(?:ですね|ですか|です)?', msg: 'You understood: platform 2, the blue train.', reply: P('はい、そうです。', 'hai, sou desu.', 'Yes, that’s right.') }],
          wrong: [{ re: '.*(?:いちばん|1ばん|おれんじ|あかい).*', msg: 'Not quite. The worker said にばんせん (platform 2) and あおい (blue).' }]
        },
        {
          id: 's3', speaker: 'Station worker', task: 'Thank the station worker.', effect: 'board',
          line: P('お{気|き}を つけて。', 'o-ki o tsukete.', 'Take care.'),
          hint: '“thank you (polite)”.',
          model: P('ありがとうございます', 'arigatou gozaimasu', 'Thank you'),
          nudge: 'Say thank you.',
          choices: [C('ありがとうございます', 'arigatou gozaimasu'), C('いただきます', 'itadakimasu', 'incorrect'), C('ありがとう', 'arigatou', 'partial')],
          accept: [{ re: YES + '(?:どうも)?ありがとうございま(?:す|した)', msg: 'A polite thank-you. Your train is here!', reply: P('いってらっしゃい。', 'itterasshai.', 'Have a good trip.') }],
          partial: [{ re: '(?:どうも)?ありがとう|どうも', msg: 'That is a casual thanks. With station staff, ありがとうございます is better.' }]
        }
      ]
    },

    /* ---------------------------------------------------------------- 4 */
    {
      id: 'phone', title: 'A call with Hana', icon: '4',
      goal: 'Chat with Hana, a distant relative. Learn who is in her family and what they do.',
      words: [
        P('{母|はは}・お{母|かあ}さん', 'haha · okaasan', 'my mother · your/their mother'),
        P('{父|ちち}・お{父|とう}さん', 'chichi · otousan', 'my father · your/their father'),
        P('{姉|あね}・お{姉|ねえ}さん', 'ane · oneesan', 'my older sister · your/their older sister'),
        P('{兄|あに}・お{兄|にい}さん', 'ani · oniisan', 'my older brother · your/their older brother'),
        P('{妹|いもうと}・{妹|いもうと}さん', 'imouto · imoutosan', 'my younger sister · your/their younger sister'),
        P('{看護師|かんごし}・{会社員|かいしゃいん}', 'kangoshi · kaishain', 'nurse · company employee'),
        P('{先生|せんせい}・{学生|がくせい}', 'sensei · gakusei', 'teacher · student')
      ],
      note: 'Talking about YOUR OWN family to someone else, use the plain humble words (はは, ちち, あね). Talking about THEIR family, add respect (おかあさん, おとうさん, おねえさん, いもうとさん).',
      turns: [
        {
          id: 'p1', speaker: 'Hana', task: 'Answer the phone: say you are well.',
          line: P('もしもし、はなです。{元気|げんき}ですか？', 'moshimoshi, Hana desu. genki desu ka?', 'Hello, it’s Hana. How are you?'),
          hint: 'Say “Yes, I’m well”.',
          model: P('はい、{元気|げんき}です', 'hai, genki desu', 'Yes, I’m well'),
          nudge: 'Say you are well: げんき.',
          choices: [C('はい、{元気|げんき}です', 'hai, genki desu'), C('はい、{学生|がくせい}です', 'hai, gakusei desu', 'incorrect'), C('おやすみなさい', 'oyasumi nasai', 'incorrect')],
          accept: [{ re: YES + '(?:もしもし)?' + YES + 'げんきです(?:よ)?(?:はなさん(?:は|わ))?', msg: 'You told Hana you are well.', reply: P('よかった！ わたしの {母|はは}は {看護師|かんごし}です。', 'yokatta! watashi no haha wa kangoshi desu.', 'I’m glad! My mother is a nurse.'), reveal: 'mother' }],
          partial: [{ re: 'はい|げんき', msg: 'Understood. A fuller answer is はい、げんきです.' }]
        },
        {
          id: 'p2', speaker: 'Hana', task: 'Ask Hana about the job of her father, older brother or younger sister. Use the respectful family word.',
          line: P('わたしの かぞく、おぼえてね。', 'watashi no kazoku, oboete ne.', 'Get to know my family!'),
          hint: '[family word]の おしごとは なんですか？ For HER family use おとうさん, おにいさん or いもうとさん.',
          model: P('お{兄|にい}さんの お{仕事|しごと}は {何|なん}ですか？', 'oniisan no oshigoto wa nan desu ka?', 'What is your older brother’s job?'),
          nudge: 'Ask with …のおしごとはなんですか.',
          choices: [C('お{父|とう}さんの お{仕事|しごと}は {何|なん}ですか？', 'otousan no oshigoto wa nan desu ka?'), C('お{兄|にい}さんの お{仕事|しごと}は {何|なん}ですか？', 'oniisan no oshigoto wa nan desu ka?'), C('{妹|いもうと}さんの お{仕事|しごと}は {何|なん}ですか？', 'imoutosan no oshigoto wa nan desu ka?'), C('{兄|あに}の お{仕事|しごと}は {何|なん}ですか？', 'ani no oshigoto wa nan desu ka?', 'partial')],
          accept: [
            { re: '(?:はなさんの)?おとうさん(?:の(?:お)?しごと(?:は|わ)(?:な[んに](?:です)?(?:か)?)?|(?:は|わ)(?:な[んに]のしごと(?:お)?してい?ますか))', msg: 'You asked about her father, using the respectful お父さん.', reply: P('{父|ちち}は {会社員|かいしゃいん}です。', 'chichi wa kaishain desu.', 'My father is a company employee.'), reveal: 'father' },
            { re: '(?:はなさんの)?おにいさん(?:の(?:お)?しごと(?:は|わ)(?:な[んに](?:です)?(?:か)?)?|(?:は|わ)(?:な[んに]のしごと(?:お)?してい?ますか))', msg: 'You asked about her older brother, using お兄さん.', reply: P('{兄|あに}は {先生|せんせい}です。', 'ani wa sensei desu.', 'My older brother is a teacher.'), reveal: 'brother' },
            { re: '(?:はなさんの)?いもうとさん(?:の(?:お)?しごと(?:は|わ)(?:な[んに](?:です)?(?:か)?)?|(?:は|わ)(?:な[んに]のしごと(?:お)?してい?ますか))', msg: 'You asked about her younger sister, using 妹さん.', reply: P('{妹|いもうと}は {学生|がくせい}です。', 'imouto wa gakusei desu.', 'My younger sister is a student.'), reveal: 'sister' }
          ],
          partial: [
            { re: '(?:ちち|あに|いもうと)の(?:お)?しごと(?:は|わ).*', msg: 'I understood the question, but ちち / あに / いもうと are for YOUR OWN family. For Hana’s, say おとうさん, おにいさん or いもうとさん.' },
            { re: '(?:おとうさん|おにいさん|いもうとさん)(?:は|わ)?', msg: 'You named the person. Add the question: …のおしごとはなんですか.' },
            { re: '(?:お)?しごと(?:は|わ)な[んに]ですか', msg: 'You asked “What is (the) job?” Say whose: おにいさんの …' }
          ],
          wrong: [{ re: 'おかあさん.*', msg: 'She just told you: her mother is a nurse (かんごし). Ask about someone else.' }]
        },
        {
          id: 'p3', speaker: 'Hana', task: 'Check your family card: your older sister Emi is a nurse. Answer about YOUR sister.',
          line: P('お{姉|ねえ}さんの お{仕事|しごと}は {何|なん}ですか？', 'oneesan no oshigoto wa nan desu ka?', 'What is your older sister’s job?'),
          hint: 'She says お姉さん to be respectful. For your own sister, answer with あね.',
          model: P('{姉|あね}は {看護師|かんごし}です', 'ane wa kangoshi desu', 'My older sister is a nurse'),
          nudge: 'Start with あねは, then the job, then です.',
          choices: [C('{姉|あね}は {看護師|かんごし}です', 'ane wa kangoshi desu'), C('お{姉|ねえ}さんは {看護師|かんごし}です', 'oneesan wa kangoshi desu', 'partial'), C('{姉|あね}は {学生|がくせい}です', 'ane wa gakusei desu', 'incorrect')],
          accept: [{ re: YES + '(?:(?:わたしの)?(?:あね|あねのしごと)(?:は|わ))?かんごしです(?:よ)?', msg: 'You answered about your own sister correctly.', reply: P('かんごし！ {母|はは}と おなじですね。', 'kangoshi! haha to onaji desu ne.', 'A nurse! Same as my mother.') }],
          partial: [
            { re: '(?:わたしの)?おねえさん(?:は|わ)かんごしです', msg: 'The job is right. But お姉さん is for other people’s sisters. For yours, say あね.' },
            { re: 'かんごし|(?:あね(?:は|わ))かんごし', msg: 'Right job. Finish the sentence politely with です.' }
          ],
          wrong: [{ re: '(?:(?:あね|おねえさん)(?:は|わ))?(?:がくせい|せんせい|かいしゃいん)です', msg: 'Good pattern, wrong job. Your card says Emi is a かんごし (nurse).' }]
        },
        {
          id: 'p4', speaker: 'Hana', task: 'Say goodbye warmly.',
          line: P('また {電話|でんわ}してね！', 'mata denwa shite ne!', 'Call me again!'),
          hint: '“See you again” starts with また.',
          model: P('はい、またね', 'hai, mata ne', 'Yes, see you'),
          nudge: 'Say “see you” with また.',
          choices: [C('はい、またね', 'hai, mata ne'), C('いただきます', 'itadakimasu', 'incorrect'), C('おはようございます', 'ohayou gozaimasu', 'incorrect')],
          accept: [{ re: YES + '(?:うん)?(?:また(?:ね|でんわします(?:ね)?)?|じゃあ?(?:また)?ね?|さようなら|ばいばい)', msg: 'A friendly goodbye.', reply: P('またね！', 'mata ne!', 'See you!') }],
          partial: [{ re: 'はい', msg: 'You agreed. Add またね (see you).' }]
        }
      ]
    },

    /* ---------------------------------------------------------------- 5 */
    {
      id: 'food', title: 'A little restaurant', icon: '5',
      goal: 'Order one dish and answer the server’s question.',
      words: [
        P('これを お{願|ねが}いします', 'kore o onegaishimasu', 'This, please'),
        P('ラーメン・おにぎり', 'raamen · onigiri', 'ramen · rice ball'),
        P('お{飲|の}み{物|もの}', 'onomimono', 'a drink'),
        P('お{茶|ちゃ}・お{水|みず}', 'ocha · omizu', 'tea · water')
      ],
      turns: [
        {
          id: 'f1', speaker: 'Server', task: 'Order one dish: ramen, a rice ball, or point and say “this, please”.', effect: 'order',
          line: P('いらっしゃいませ！ ご{注文|ちゅうもん}は？', 'irasshaimase! gochuumon wa?', 'Welcome! What would you like?'),
          hint: 'thing + を おねがいします. これ means “this”.',
          model: P('これを お{願|ねが}いします', 'kore o onegaishimasu', 'This, please'),
          nudge: 'Name a dish (or これ), then をおねがいします.',
          choices: [C('これを お{願|ねが}いします', 'kore o onegaishimasu'), C('ラーメンを ください', 'raamen o kudasai'), C('おにぎりを お{願|ねが}いします', 'onigiri o onegaishimasu'), C('これは {何|なん}ですか', 'kore wa nan desu ka', 'partial')],
          accept: [
            { re: '(?:すみません)?(?:これ|こちら)お?' + PLEASE, msg: 'You ordered by pointing. Easy and natural.', reply: P('はい、おすすめの カレーですね。', 'hai, osusume no karee desu ne.', 'Sure, our recommended curry.'), food: 'curry' },
            { re: '(?:すみません)?(?:らめん|らあめん|らーめん)(?:お?(?:ひとつ)?' + PLEASE + ')', msg: 'You ordered ramen.', reply: P('はい、ラーメンですね。', 'hai, raamen desu ne.', 'Sure, ramen.'), food: 'ramen' },
            { re: '(?:すみません)?おにぎり(?:お?(?:ひとつ)?' + PLEASE + ')', msg: 'You ordered a rice ball.', reply: P('はい、おにぎりですね。', 'hai, onigiri desu ne.', 'Sure, a rice ball.'), food: 'onigiri' }
          ],
          partial: [
            { re: 'これ(?:は|わ)なんですか', msg: 'You asked “What is this?” — a great question. To order it, say これをおねがいします.' },
            { re: '(?:これ|らめん|らあめん|らーめん|おにぎり)(?:です)?', msg: 'You named it. To order, add をおねがいします.' },
            { re: PLEASE, msg: 'You said “please”. Say what you want first: これを …' }
          ]
        },
        {
          id: 'f2', speaker: 'Server', task: 'Answer the question: would you like a drink? Choose tea, water, or no thank you.', effect: 'drink',
          line: P('お{飲|の}み{物|もの}は いかがですか？', 'onomimono wa ikaga desu ka?', 'Would you like a drink?'),
          hint: 'Order it the same way (お水を おねがいします), or say いいえ、だいじょうぶです (no, I’m fine).',
          model: P('お{水|みず}を お{願|ねが}いします', 'omizu o onegaishimasu', 'Water, please'),
          nudge: 'Ask for おちゃ or おみず, or decline politely.',
          choices: [C('お{水|みず}を お{願|ねが}いします', 'omizu o onegaishimasu'), C('お{茶|ちゃ}を ください', 'ocha o kudasai'), C('いいえ、{大丈夫|だいじょうぶ}です', 'iie, daijoubu desu'), C('いただきます', 'itadakimasu', 'incorrect')],
          accept: [
            { re: YES + '(?:じゃあ?)?(?:お)?みず(?:お?' + PLEASE + ')', msg: 'You asked for water, using the word you learned with the dog.', reply: P('はい、お{水|みず}ですね。', 'hai, omizu desu ne.', 'Sure, water.'), drink: 'water' },
            { re: YES + '(?:じゃあ?)?おちゃ(?:お?' + PLEASE + ')', msg: 'You asked for tea.', reply: P('はい、お{茶|ちゃ}ですね。', 'hai, ocha desu ne.', 'Sure, tea.'), drink: 'tea' },
            { re: '(?:いいえ)?(?:けっこうです|だいじょうぶです)', msg: 'A polite “no, thank you”.', reply: P('かしこまりました。', 'kashikomarimashita.', 'Certainly.'), drink: 'none' }
          ],
          partial: [{ re: '(?:お)?みず|おちゃ|いいえ|はい', msg: 'I got the idea. Make it polite: お水をおねがいします, or いいえ、だいじょうぶです.' }]
        },
        {
          id: 'f3', speaker: 'Server', task: 'Your meal arrives. What do you say now? (Think back to breakfast.)', effect: 'served',
          line: P('おまたせしました。どうぞ。', 'omatase shimashita. douzo.', 'Sorry for the wait. Here you are.'),
          hint: 'The same phrase you said before breakfast.',
          model: P('いただきます', 'itadakimasu', 'said before eating'),
          nudge: 'Use the before-eating phrase.',
          choices: [C('ごちそうさまでした', 'gochisousama deshita', 'incorrect'), C('いただきます', 'itadakimasu'), C('もしもし', 'moshimoshi', 'incorrect')],
          accept: [{ re: '(?:ありがとう(?:ございます)?)?いただきます', msg: 'You remembered it from breakfast!', reply: P('ごゆっくり。', 'goyukkuri.', 'Enjoy your meal.') }],
          wrong: [{ re: 'ごちそうさま(?:でした)?', msg: 'Save that for after you finish. Before eating: いただきます.' }]
        }
      ]
    },

    /* ---------------------------------------------------------------- 6 */
    {
      id: 'evening', title: 'End of the day', icon: '6',
      goal: 'Remember two things from the day, then tuck Mochi in.',
      words: [P('おやすみ', 'oyasumi', 'good night')],
      turns: [
        {
          id: 'e1', speaker: 'Mochi', task: 'Before bed you pick up your toothbrush. Say what you do.', effect: 'brush',
          line: P('ねるまえに、なにをしますか？', 'neru mae ni, nani o shimasu ka?', 'What do you do before bed?'),
          hint: 'You said this first thing in the morning.',
          model: P('{歯|は}を{磨|みが}きます', 'ha o migakimasu', 'I brush my teeth'),
          nudge: 'Remember your morning routine.',
          choices: [C('{朝|あさ}ごはんを{作|つく}ります', 'asagohan o tsukurimasu', 'incorrect'), C('{歯|は}を{磨|みが}きます', 'ha o migakimasu'), C('{水|みず}をあげます', 'mizu o agemasu', 'incorrect')],
          accept: [{ re: YES + 'はお?(?:みがきます|みがく)' + END, msg: 'You remembered it. Well done.', reply: P('ぴかぴか！', 'pikapika!', 'Sparkly!') }],
          partial: [{ re: 'はお?|みがきます', msg: 'Almost: put both parts together, はを + みがきます.' }]
        },
        {
          id: 'e2', speaker: 'Mochi', task: 'Say good night to Mochi.', effect: 'sleep',
          line: P('ねむいです…', 'nemui desu…', 'I’m sleepy…'),
          hint: 'The night-time partner of おはよう.',
          model: P('おやすみ', 'oyasumi', 'Good night'),
          nudge: 'Say good night.',
          choices: [C('おやすみ', 'oyasumi'), C('おはよう', 'ohayou', 'incorrect'), C('いただきます', 'itadakimasu', 'incorrect')],
          accept: [{ re: 'おやすみ(?:なさい)?(?:もち)?', msg: 'Good night. おやすみなさい is the polite version.', reply: P('おやすみ…', 'oyasumi…', 'Good night…') }],
          wrong: [{ re: 'おはよう?(?:ございます)?', msg: 'That is “good morning”. At bedtime, say おやすみ.' }]
        }
      ]
    }
  ];

  // Family charts used on the phone call. Jobs marked `reveal` start hidden.
  const FAMILY = {
    hana: [
      { id: 'mother', rel: 'mother', name: 'Keiko', hers: '{母|はは}', yours: 'お{母|かあ}さん', job: '{看護師|かんごし} (nurse)' },
      { id: 'father', rel: 'father', name: 'Makoto', hers: '{父|ちち}', yours: 'お{父|とう}さん', job: '{会社員|かいしゃいん} (company employee)' },
      { id: 'brother', rel: 'older brother', name: 'Ren', hers: '{兄|あに}', yours: 'お{兄|にい}さん', job: '{先生|せんせい} (teacher)' },
      { id: 'sister', rel: 'younger sister', name: 'Mio', hers: '{妹|いもうと}', yours: '{妹|いもうと}さん', job: '{学生|がくせい} (student)' }
    ],
    you: { rel: 'older sister', name: 'Emi', mine: '{姉|あね}', theirs: 'お{姉|ねえ}さん', job: '{看護師|かんごし} (nurse)' }
  };

  // Dragon stages. A perfect day earns 200+ points, so "Young dragon" is reachable on day one.
  const STAGES = [
    { id: 'egg', name: 'Egg', at: 0 },
    { id: 'hatchling', name: 'Hatchling', at: 40 },
    { id: 'young', name: 'Young dragon', at: 150 },
    { id: 'sky', name: 'Sky dragon', at: 360 }
  ];

  // English meanings for the suggested-phrase buttons (key = the phrase without furigana).
  const MEANINGS = {
    'にんじんを あげます': 'I will give a carrot',
    'おはよう': 'Good morning (casual)',
    'おやすみ': 'Good night',
    'ありがとう': 'Thanks (casual)',
    '歯を磨きます': 'I brush my teeth',
    '顔を洗います': 'I wash my face',
    '歯を食べます': 'I eat teeth',
    '朝ごはんを作ります': 'I make breakfast',
    '朝ごはんを食べます': 'I eat breakfast',
    'いただきます': '(said before eating)',
    'ごちそうさまでした': '(said after eating)',
    'すみません': 'Excuse me',
    'おはようございます': 'Good morning (polite)',
    'おやすみなさい': 'Good night (polite)',
    '水をあげます': 'I will give water',
    '魚をあげます': 'I will give fish',
    'にんじんをあげます': 'I will give a carrot',
    'うさぎに にんじんを あげます': 'I will give the rabbit a carrot',
    '猫に 魚を あげます': 'I will give the cat fish',
    '犬に 水を あげました': 'I gave the dog water',
    'うさぎに にんじんを あげました': 'I gave the rabbit a carrot',
    'どの電車に 乗れば いいですか？': 'Which train should I take?',
    'すみません、みどりまちは どの電車ですか？': 'Excuse me, which train is for Midori-machi?',
    'これを おねがいします': 'This, please',
    '一番線ですね': 'Platform 1, right?',
    '二番線ですね': 'Platform 2, right?',
    'オレンジの 電車ですね': 'The orange train, right?',
    'ありがとうございます': 'Thank you (polite)',
    'はい、元気です': 'Yes, I’m well',
    'はい、学生です': 'Yes, I’m a student',
    'お父さんの お仕事は 何ですか？': 'What is your father’s job?',
    'お兄さんの お仕事は 何ですか？': 'What is your older brother’s job?',
    '妹さんの お仕事は 何ですか？': 'What is your younger sister’s job?',
    '兄の お仕事は 何ですか？': 'What is MY older brother’s job?',
    '姉は 看護師です': 'My older sister is a nurse',
    'お姉さんは 看護師です': 'Your older sister is a nurse',
    '姉は 学生です': 'My older sister is a student',
    'はい、またね': 'Yes, see you',
    'これを お願いします': 'This, please',
    'ラーメンを ください': 'Ramen, please',
    'おにぎりを お願いします': 'A rice ball, please',
    'これは 何ですか': 'What is this?',
    'お水を お願いします': 'Water, please',
    'お茶を ください': 'Tea, please',
    'いいえ、大丈夫です': 'No, I’m fine',
    'もしもし': 'Hello (on the phone)'
  };

  const api = { SCENES, FAMILY, STAGES, MEANINGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Content = api;
})(typeof window !== 'undefined' ? window : globalThis);

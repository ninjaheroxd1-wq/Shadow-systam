import type { AllyBondState, AllyDepthProfile, AnimeAlly, BiText } from '../types/shadow';

export function getBondXpForNextRank(rank: number): number {
  const r = Math.max(1, Math.min(10, Math.floor(rank)));
  return Math.round(40 + Math.pow(r, 1.55) * 28);
}

export function getAllyBondMultiplier(bondRank: number): number {
  // Rank 1 = 1.0x, Rank 10 = 2.08x auto-attack & ultimate synergy!
  return Number((1 + (Math.max(1, Math.min(10, bondRank)) - 1) * 0.12).toFixed(2));
}

export function getDefaultBondState(allyId: string): AllyBondState {
  return {
    allyId,
    rank: 1,
    xp: 0,
    conversationsDone: 0,
    chosenNodeIds: [],
  };
}

// Rich branching multi-turn dialogue trees & Ultimate Combos for the 9 Core Icons + Sung Jin-Woo!
export const CORE_ALLY_DEPTH: Record<string, AllyDepthProfile> = {
  ally_rimuru: {
    allyId: 'ally_rimuru',
    ultimateName: { ar: 'بيلزيبوث العاصفة', en: 'Beelzebuth Tempest' },
    ultimateTagline: { ar: 'تلتهم العاصفة شريط صحة البوس وتحول طاقته لخبرة!', en: 'Devours the boss guard and turns its energy into XP.' },
    ultimateBaseDamage: 240,
    ultimateColor: '#38bdf8',
    bondPerkByRank: { ar: '+12% ضرر لكل رتبة رابطة + مكافأة متوازن لتيمبست', en: '+12% hit dmg per bond rank + balanced Tempest bonus' },
    rootNodeId: 'rim_1',
    nodes: {
      rim_1: {
        id: 'rim_1',
        prompt: {
          ar: 'أهلاً بك في تيمبست! لاحظت أن قائمة مهامك بدأت تتراكم… ما خطتك لإدارة هذه الجولة؟',
          en: 'Welcome back to Tempest! Your quest board is growing—how do we tackle this round?',
        },
        choices: [
          {
            id: 'rim_c1',
            label: { ar: 'نقسمها لخطوات صغيرة ونهزم الأسهل أولاً', en: 'Break it into small steps and clear the easiest first' },
            tone: 'tactical',
            reply: { ar: 'أحسنت! تماماً كما بنينا مدينة تيمبست: حجر فوق حجر تصنع معجزة.', en: 'Smart call! Just like building Tempest—one solid brick at a time.' },
            bondXp: 24,
            comboGain: 22,
            nextNodeId: 'rim_2',
          },
          {
            id: 'rim_c2',
            label: { ar: 'نهاجم أصعب مهمة مباشرة بكامل قوتنا!', en: 'Rush the toughest quest head-on right now!' },
            tone: 'hype',
            reply: { ar: 'هههه هذا هو الحماس! جهّز نفسك، سأفتح لك درع الحماية أثناء الهجوم.', en: 'Haha, bold energy! I will cover your flank with Tempest shield.' },
            bondXp: 20,
            comboGain: 30,
            goldGain: 20,
            nextNodeId: 'rim_2',
          },
          {
            id: 'rim_c3',
            label: { ar: 'نرتاح قليلاً ونراجع الأولويات بهدوء', en: 'Take a calm breath and realign priorities' },
            tone: 'calm',
            reply: { ar: 'حكمة عظيمة. القائد الذكي يحمي طاقته قبل المعركة الكبيرة.', en: 'Wise ruling. True leaders guard their stamina before the raid.' },
            bondXp: 28,
            comboGain: 15,
            nextNodeId: 'rim_2',
          },
        ],
      },
      rim_2: {
        id: 'rim_2',
        prompt: {
          ar: 'الآن أصبحت رابطتنا أقوى! أي دعم تفضله مني ضد البوس القادم؟',
          en: 'Our bond is warming up! What Tempest support do you want against the boss?',
        },
        choices: [
          {
            id: 'rim_2a',
            label: { ar: 'اشحن كومبو بيلزيبوث للضربة القاضية', en: 'Supercharge Beelzebuth combo meter' },
            tone: 'hype',
            reply: { ar: 'تم! أستشعر الطاقة تتجمع الآن… اضرب بمجرد اكتمال الشريط!', en: 'Locked in! I feel the mana surging—fire when the bar hits 100%!' },
            bondXp: 22,
            comboGain: 32,
          },
          {
            id: 'rim_2b',
            label: { ar: 'ركز على زيادة متابعي المدينة والذهب', en: 'Focus on city followers & treasury gold' },
            tone: 'tactical',
            reply: { ar: 'صفقة ممتازة لتيمبست! إليك دفعة ذهب فورية لخزينتك.', en: 'Great policy for Tempest! Sending a treasury boost your way.' },
            bondXp: 26,
            comboGain: 18,
            goldGain: 45,
          },
        ],
      },
    },
  },
  ally_ayano: {
    allyId: 'ally_ayano',
    ultimateName: { ar: 'كش ملك الغرفة البيضاء', en: 'White Room Checkmate' },
    ultimateTagline: { ar: 'ضربة حسابية صامتة تكشف نقطة ضعف البوس وتنهيه.', en: 'Cold mathematical strike exploiting the boss’s exact blindspot.' },
    ultimateBaseDamage: 265,
    ultimateColor: '#818cf8',
    bondPerkByRank: { ar: '+12% دقة الضربة التلقائية لكل رتبة رابطة', en: '+12% precision strike per bond rank' },
    rootNodeId: 'aya_1',
    nodes: {
      aya_1: {
        id: 'aya_1',
        prompt: {
          ar: 'لاحظت تشتتاً بسيطاً في إيقاعك. في الغرفة البيضاء، المشاعر لا تحسم النتيجة — بل الحسابات. ما قرارك؟',
          en: 'Your cadence dipped slightly. In the White Room, numbers win—not impulses. Your move?',
        },
        choices: [
          {
            id: 'aya_c1',
            label: { ar: 'سأغلق كل المشتتات وأبدأ ساعة تركيز صامتة', en: 'Kill all distractions and lock a silent 60m block' },
            tone: 'tactical',
            reply: { ar: 'جيد. الفوز يبدأ قبل أن يلمس أحدهم أول قطعة شطرنج.', en: 'Good. Victory is decided before the first piece moves.' },
            bondXp: 30,
            comboGain: 26,
            nextNodeId: 'aya_2',
          },
          {
            id: 'aya_c2',
            label: { ar: 'أحتاج منافساً أقوى يدفعني للأعلى', en: 'Give me a harder challenge to push my ceiling' },
            tone: 'hype',
            reply: { ar: 'مثير للاهتمام. سأرفع شحن الهجوم ضد البوس… أثبت لي مستواك.', en: 'Interesting. I will charge the ambush gauge—prove your ceiling.' },
            bondXp: 24,
            comboGain: 34,
            nextNodeId: 'aya_2',
          },
        ],
      },
      aya_2: {
        id: 'aya_2',
        prompt: {
          ar: 'النتائج تبدأ بالظهور. هل تفضل أن تبقى خطواتنا في الخفاء أم نعلنها؟',
          en: 'Progress is compounding. Do we stay hidden or reveal our strength?',
        },
        choices: [
          {
            id: 'aya_2a',
            label: { ar: 'في الخفاء حتى تكتمل كل النقلة', en: 'Stay silent until checkmate' },
            tone: 'calm',
            reply: { ar: 'اختيار مثالي. دَع الأرقام وحدها تصدم الجميع لاحقاً.', en: 'Optimal choice. Let the final rank do all the talking.' },
            bondXp: 32,
            comboGain: 24,
            goldGain: 35,
          },
          {
            id: 'aya_2b',
            label: { ar: 'افتح الضربة الآن وأسقط البوس', en: 'Reveal our hand and break the boss now' },
            tone: 'tactical',
            reply: { ar: 'كما تريد… الوقت مناسب لإسقاط الملك.', en: 'Very well. The board is set to drop the king.' },
            bondXp: 22,
            comboGain: 35,
          },
        ],
      },
    },
  },
  ally_lloyd: {
    allyId: 'ally_lloyd',
    ultimateName: { ar: 'انهيار الإقطاعية الذهبي', en: 'Estate Collapse' },
    ultimateTagline: { ar: 'قصف هندسي يسحق البوس ويمطر جيبك بالذهب!', en: 'Engineering avalanche crushing the boss and raining pure gold.' },
    ultimateBaseDamage: 235,
    ultimateColor: '#eab308',
    bondPerkByRank: { ar: '+12% ضرر + مكافآت ذهب إضافية من الحوارات', en: '+12% dmg + extra gold dividends' },
    rootNodeId: 'llo_1',
    nodes: {
      llo_1: {
        id: 'llo_1',
        prompt: {
          ar: 'يا شريكي! كل دقيقة ضائعة هي ذهب يتبخر أمام عيني! أي صفقة نبرم اليوم؟',
          en: 'Partner! Every wasted minute is gold evaporating before my eyes! What deal are we signing?',
        },
        choices: [
          {
            id: 'llo_c1',
            label: { ar: 'نركز على المهمة الأعلى عائداً بالخبرة والذهب', en: 'Tackle the highest-ROI quest first' },
            tone: 'tactical',
            reply: { ar: 'واو! دماغك يعمل بعقلية المليونير! إليك مكافأة فورية!', en: 'Haha, a true genius investor! Take this signing bonus!' },
            bondXp: 28,
            comboGain: 22,
            goldGain: 55,
            nextNodeId: 'llo_2',
          },
          {
            id: 'llo_c2',
            label: { ar: 'أضف ضربة مهندسة قوية ضد البوس أولاً!', en: 'Hit the boss with a bold construction blast!' },
            tone: 'witty',
            reply: { ar: 'أجل! إذا سقط البوس مبكراً ارتفع سعر أراضينا عشرة أضعاف!', en: 'Yes! Once the boss falls, property value skyrockets tenfold!' },
            bondXp: 24,
            comboGain: 32,
            goldGain: 25,
            nextNodeId: 'llo_2',
          },
        ],
      },
      llo_2: {
        id: 'llo_2',
        prompt: {
          ar: 'العقد جاهز… هل نحتفظ بالذهب للغاتشا أم نطوّر عتادنا؟',
          en: 'Contract ready! Hoard gold for Gacha or reinvest in gear?',
        },
        choices: [
          {
            id: 'llo_2a',
            label: { ar: 'نجمع احتياطي ذهب ضخم لسحب ×5!', en: 'Stack gold for a 5× Gacha summon!' },
            tone: 'witty',
            reply: { ar: 'المجازفة المحسوبة هي طعم الحياة… خذ دفعة إضافية!', en: 'Calculated thrills! Here is a small dividend.' },
            bondXp: 26,
            comboGain: 20,
            goldGain: 50,
          },
          {
            id: 'llo_2b',
            label: { ar: 'حوّل الطاقة لشحن كومبو سحق البوس', en: 'Channel everything into boss combo gauge' },
            tone: 'hype',
            reply: { ar: 'تم! حضّر خوذتك، هذا السقوط سيكون مكلفاً للبوس!', en: 'Done! Brace yourself—this demolition hits hard!' },
            bondXp: 24,
            comboGain: 34,
          },
        ],
      },
    },
  },
  ally_frieren: {
    allyId: 'ally_frieren',
    ultimateName: { ar: 'زولتراك الأبدية', en: 'Zoltraak Finale' },
    ultimateTagline: { ar: 'شعاع سحري نقي يمزق درع البوس بدقة مئات السنين.', en: 'Pure arcane beam piercing boss armor with timeless precision.' },
    ultimateBaseDamage: 255,
    ultimateColor: '#34d399',
    bondPerkByRank: { ar: '+12% ضرر سحري + زيادة نقاط الرابطة', en: '+12% arcane dmg + steady bond growth' },
    rootNodeId: 'fri_1',
    nodes: {
      fri_1: {
        id: 'fri_1',
        prompt: {
          ar: 'ما أسرع مرور الأيام… حتى بضع دقائق من التعلّم اليوم ستبدو مذهلة بعد سنة كاملة.',
          en: 'Days pass so swiftly… even a few steady minutes today shine brightly a year from now.',
        },
        choices: [
          {
            id: 'fri_c1',
            label: { ar: 'أريد أن أبني عادة يومية تدوم سنوات', en: 'I want to build a habit that lasts for years' },
            tone: 'calm',
            reply: { ar: 'هكذا يتحدث المسافر الحكيم. سأذكرك دائماً بكل خطوة صغيرة.', en: 'Spoken like a true traveler. I will walk every small step with you.' },
            bondXp: 34,
            comboGain: 20,
            nextNodeId: 'fri_2',
          },
          {
            id: 'fri_c2',
            label: { ar: 'علميني تعويذة سريعة لكسر البوس!', en: 'Teach me a fast spell to shatter this boss!' },
            tone: 'hype',
            reply: { ar: 'زولتراك تكفي دائماً إذا وجهتها بهدوء وثبات.', en: 'Zoltraak is always enough when cast with calm resolve.' },
            bondXp: 24,
            comboGain: 32,
            nextNodeId: 'fri_2',
          },
        ],
      },
      fri_2: {
        id: 'fri_2',
        prompt: {
          ar: 'أحب جمع التعاويذ النادرة… هل نبحث عن كنز معرفي أم نضرب الزعيم؟',
          en: 'I love collecting quiet spells. Gather lore today or break the boss?',
        },
        choices: [
          {
            id: 'fri_2a',
            label: { ar: 'نفتح صفحة جديدة من المعرفة أولاً', en: 'Record a fresh page of knowledge first' },
            tone: 'calm',
            reply: { ar: 'قرار دافئ. حتى الذكريات الصغيرة تستحق التدوين.', en: 'A warm choice. Even tiny memories deserve to be kept.' },
            bondXp: 32,
            comboGain: 20,
            goldGain: 30,
          },
          {
            id: 'fri_2b',
            label: { ar: 'أطلقي زولتراك بكل طاقتك!', en: 'Charge Zoltraak to full power!' },
            tone: 'tactical',
            reply: { ar: 'حسناً… الشريط يلمع الآن. حان وقت الحسم.', en: 'Very well… the mana ring glows brightly now.' },
            bondXp: 24,
            comboGain: 36,
          },
        ],
      },
    },
  },
  ally_senku: {
    allyId: 'ally_senku',
    ultimateName: { ar: 'ضربة مملكة العلم', en: 'Kingdom of Science Strike' },
    ultimateTagline: { ar: 'تفاعل كيميائي محسوب يفجّر 10 مليارات بالمئة من الطاقة!', en: 'Ten billion percent calibrated reaction blasting the boss wide open!' },
    ultimateBaseDamage: 260,
    ultimateColor: '#f59e0b',
    bondPerkByRank: { ar: '+12% كفاءة حسابية + تسريع شحن الكومبو', en: '+12% scientific efficiency & combo rate' },
    rootNodeId: 'sen_1',
    nodes: {
      sen_1: {
        id: 'sen_1',
        prompt: {
          ar: 'كوكوكو… هل لديك خطة مقاسة بالأرقام أم تعتمد على الحماس فقط؟',
          en: 'Kukuku… running on measurable data today or pure guesswork?',
        },
        choices: [
          {
            id: 'sen_c1',
            label: { ar: 'مؤقت 60د تركيز و20د راحة — علم خالص!', en: '60m focus & 20m recovery — pure science!' },
            tone: 'tactical',
            reply: { ar: 'مثير جداً! هذا هو التوازن الحراري الأمثل لعقلك بنسبة عشرة مليارات بالمئة!', en: 'Get excited! Ten billion percent optimal cognitive thermodynamics!' },
            bondXp: 30,
            comboGain: 26,
            nextNodeId: 'sen_2',
          },
          {
            id: 'sen_c2',
            label: { ar: 'خلينا نجرّب ونعدّل أثناء المعركة!', en: 'Experiment live and iterate mid-battle!' },
            tone: 'hype',
            reply: { ar: 'طريقة التجربة والخطأ! هكذا وُلدت أعظم الاختراعات في التاريخ!', en: 'Trial and error! That is literally how humanity built rockets!' },
            bondXp: 24,
            comboGain: 32,
            goldGain: 25,
            nextNodeId: 'sen_2',
          },
        ],
      },
      sen_2: {
        id: 'sen_2',
        prompt: {
          ar: 'التجربة ناجحة! أين نوجه طاقة المفاعل الآن؟',
          en: 'Experiment succeeded! Where should we route reactor power?',
        },
        choices: [
          {
            id: 'sen_2a',
            label: { ar: 'نحو مقياس الكومبو لهدم البوس', en: 'Route power to the Ultimate Combo coil' },
            tone: 'hype',
            reply: { ar: 'الطاقة عند الذروة! اضغط زر الهجمة القصوى فور اكتمالها.', en: 'Voltage peaking! Fire the Ultimate as soon as it lights up.' },
            bondXp: 24,
            comboGain: 38,
          },
          {
            id: 'sen_2b',
            label: { ar: 'نحو مخزن الذهب والشظايا', en: 'Boost gold & lab treasury output' },
            tone: 'tactical',
            reply: { ar: 'تحسين ذكي للموارد. تفضّل هذه العلاوة العلمية!', en: 'Efficient resource loop. Take this lab dividend!' },
            bondXp: 28,
            comboGain: 20,
            goldGain: 45,
          },
        ],
      },
    },
  },
  ally_klein: {
    allyId: 'ally_klein',
    ultimateName: { ar: 'مقامرة الأحمق الكبرى', en: "Fool's Gambit" },
    ultimateTagline: { ar: 'تبديل للقدر فوق الضباب الرمادي يضاعف الضرر ويفتح الحظ.', en: 'Bends fate above the gray fog for massive surge damage.' },
    ultimateBaseDamage: 270,
    ultimateColor: '#a78bfa',
    bondPerkByRank: { ar: '+12% ضرر غامض + حظ أعلى', en: '+12% arcane hit + heightened luck' },
    rootNodeId: 'kle_1',
    nodes: {
      kle_1: {
        id: 'kle_1',
        prompt: {
          ar: 'انبعث ضوء خافت فوق الضباب الرمادي… أشعر أن اليوم يحمل لك فرصة نادرة.',
          en: 'A faint lantern flickers above the gray fog… today favors a careful move.',
        },
        choices: [
          {
            id: 'kle_c1',
            label: { ar: 'سأراقب التفاصيل الصغيرة وأتصرف بهدوء', en: 'Read the subtle clues and act calmly' },
            tone: 'calm',
            reply: { ar: 'احترام القواعد الصغيرة هو ما ينقذك دائماً من الفخاخ الكبرى.', en: 'Respecting small clues keeps you one step ahead of every trap.' },
            bondXp: 30,
            comboGain: 24,
            nextNodeId: 'kle_2',
          },
          {
            id: 'kle_c2',
            label: { ar: 'نرمي بطاقة التاروت الآن ونختبر الحظ!', en: 'Flip the tarot card and gamble boldly!' },
            tone: 'witty',
            reply: { ar: 'ابتسامة الأحمق لا تخيب… الحظ يبتسم لشجاعتك اليوم.', en: 'The Fool smiles upon bold timing. Good fortune follows.' },
            bondXp: 24,
            comboGain: 32,
            goldGain: 35,
            nextNodeId: 'kle_2',
          },
        ],
      },
      kle_2: {
        id: 'kle_2',
        prompt: {
          ar: 'بطاقتك الأخيرة جاهزة… لمن نوجه هذه الخدعة؟',
          en: 'Your final tarot card is drawn. Where does the gambit fall?',
        },
        choices: [
          {
            id: 'kle_2a',
            label: { ar: 'إلى قلب البوس لإسقاطه تماماً', en: 'Straight into the boss’s blindspot' },
            tone: 'tactical',
            reply: { ar: 'ضربة مسرحية تليق بحاكم فوق الضباب!', en: 'A theatrical strike worthy of the seat above the fog.' },
            bondXp: 26,
            comboGain: 36,
          },
          {
            id: 'kle_2b',
            label: { ar: 'حوّلها إلى مكافأة ذهب نادرة', en: 'Convert the omen into rare gold' },
            tone: 'witty',
            reply: { ar: 'صفقة سرية ناجحة — لم يلاحظ أحد شيئاً!', en: 'Quietly converted—no one saw the sleight of hand.' },
            bondXp: 28,
            comboGain: 18,
            goldGain: 50,
          },
        ],
      },
    },
  },
  ally_hollow: {
    allyId: 'ally_hollow',
    ultimateName: { ar: 'صرخة الهاوية الزرقاء', en: 'Abyss Shriek' },
    ultimateTagline: { ar: 'موجة أرواح زرقاء صامتة تمزق درع أي زعيم في الدانجن.', en: 'A haunting surge of pale soul tearing straight through boss armor.' },
    ultimateBaseDamage: 275,
    ultimateColor: '#60a5fa',
    bondPerkByRank: { ar: '+12% صلابة ونصل السكون لكل رتبة رابطة', en: '+12% nail damage & grit per bond rank' },
    rootNodeId: 'hol_1',
    nodes: {
      hol_1: {
        id: 'hol_1',
        prompt: {
          ar: '… (يُشير الفارس نحو المقعد الهادئ بين الزهور الزرقاء، مستعداً لمرافقتك بصمت.)',
          en: '… (The Vessel gestures silently toward the blue blossom bench, blade steady at its side.)',
        },
        choices: [
          {
            id: 'hol_c1',
            label: { ar: 'اجلس قليلاً لترميم الطاقة ثم نكمل الصعود', en: 'Rest at the bench briefly, then climb higher' },
            tone: 'calm',
            reply: { ar: '… (يومئ برأسه بامتنان وتشتعل حولكما هالة زرقاء صافية.)', en: '… (It nods gently as pale blue light restores your resolve.)' },
            bondXp: 34,
            comboGain: 22,
            nextNodeId: 'hol_2',
          },
          {
            id: 'hol_c2',
            label: { ar: 'اشهر النصل فوراً — لا توقف!', en: 'Draw the nail immediately—press onward!' },
            tone: 'hype',
            reply: { ar: '… (تنطلق شرارة روحية بيضاء تشحن مقياس الهاوية بسرعة.)', en: '… (Pure white soul surges rapidly into the Abyss gauge.)' },
            bondXp: 24,
            comboGain: 34,
            nextNodeId: 'hol_2',
          },
        ],
      },
      hol_2: {
        id: 'hol_2',
        prompt: {
          ar: '… (يهتز وعاء الروح بالضوء الأزرق أمام بوابة الزعيم.)',
          en: '… (The vessel hums brightly with soul energy before the boss gate.)',
        },
        choices: [
          {
            id: 'hol_2a',
            label: { ar: 'أطلق صرخة الهاوية نحو الكومبو!', en: 'Channel soul straight into Abyss Shriek!' },
            tone: 'tactical',
            reply: { ar: '… (هزة صامتة مهيبة تهز جدران هالونست.)', en: '… (A silent tremor echoes through Hallownest.)' },
            bondXp: 26,
            comboGain: 38,
          },
          {
            id: 'hol_2b',
            label: { ar: 'احمِ سلسلتي وسكينة يومي', en: 'Guard my focus & streak peace' },
            tone: 'calm',
            reply: { ar: '… (يمنحك ختم السكون وحماية الرابطة.)', en: '… (You receive a quiet blessing of unbroken poise.)' },
            bondXp: 34,
            comboGain: 18,
            goldGain: 30,
          },
        ],
      },
    },
  },
  ally_goku: {
    allyId: 'ally_goku',
    ultimateName: { ar: 'انفجار الغريزة القصوى', en: 'Ultra Instinct Surge' },
    ultimateTagline: { ar: 'قوة سايانية كاسحة تحطّم شريط صحة البوس بضربة واحدة خاطفة!', en: 'Blinding limit-breaking blast shredding boss HP in an instant!' },
    ultimateBaseDamage: 300,
    ultimateColor: '#f97316',
    bondPerkByRank: { ar: '+12% قوة التمرين والضربات لكل رتبة رابطة', en: '+12% workout & strike power per rank' },
    rootNodeId: 'gok_1',
    nodes: {
      gok_1: {
        id: 'gok_1',
        prompt: {
          ar: 'أشعر بطاقة رهيبة اليوم! هل جاهز نكسر حدّك الجديد بجولة تمرين أو قتال؟',
          en: 'I sense awesome energy today! Ready to shatter your limit with training or battle?',
        },
        choices: [
          {
            id: 'gok_c1',
            label: { ar: 'يلا! جولة 1د + 2ث راحة الآن!', en: 'Let’s go! 1m + 2s workout grind right now!' },
            tone: 'hype',
            reply: { ar: 'رائع! هذا هو الحماس الحقيقي! أشعر بغريزتي تشتعل!', en: 'Awesome! That is real Saiyan spirit—my power is climbing!' },
            bondXp: 28,
            comboGain: 36,
            nextNodeId: 'gok_2',
          },
          {
            id: 'gok_c2',
            label: { ar: 'نركز أولاً لنرفع طاقتنا بدقة عالية', en: 'Control our ki first for maximum impact' },
            tone: 'tactical',
            reply: { ar: 'صح! حتى الغريزة القصوى تحتاج هدوءاً تاماً قبل الانفجار.', en: 'Smart! Even Ultra Instinct starts with a calm, sharp mind.' },
            bondXp: 30,
            comboGain: 24,
            nextNodeId: 'gok_2',
          },
        ],
      },
      gok_2: {
        id: 'gok_2',
        prompt: {
          ar: 'هذا الخصم ممتع! كيف ننهي الجولة بأقوى شكل؟',
          en: 'This boss is fun! How do we finish this round?',
        },
        choices: [
          {
            id: 'gok_2a',
            label: { ar: 'كامي هامي ها بكل طاقة الكومبو!', en: 'Full-power Combo Kamehameha!' },
            tone: 'hype',
            reply: { ar: 'هاااا!! شريط الكومبو يغلي الآن — اضرب بقوة!', en: 'HAAA!! Combo bar blazing—let it rip!' },
            bondXp: 28,
            comboGain: 40,
          },
          {
            id: 'gok_2b',
            label: { ar: 'نستلم الغنائم ونستعد لمنافس أقوى', en: 'Claim the loot and prep for the next rival' },
            tone: 'calm',
            reply: { ar: 'متحمس لقتالنا القادم… سأبقى دائماً في صفك!', en: 'Can’t wait for our next bout—I am always in your corner!' },
            bondXp: 30,
            comboGain: 22,
            goldGain: 40,
          },
        ],
      },
    },
  },
  ally_cid: {
    allyId: 'ally_cid',
    ultimateName: { ar: 'أنا ذري — I AM ATOMIC', en: 'I Am Atomic' },
    ultimateTagline: { ar: 'انفجار ظل بنفسجي يمحي أي عائق ويهز ساحة المعركة بالكامل!', en: 'Violet atomic burst erasing boss defenses across the entire arena!' },
    ultimateBaseDamage: 310,
    ultimateColor: '#d94662',
    bondPerkByRank: { ar: '+12% ضرر حاسم + طاقة Atomic متصاعدة', en: '+12% critical burst + Atomic scaling' },
    rootNodeId: 'cid_1',
    nodes: {
      cid_1: {
        id: 'cid_1',
        prompt: {
          ar: 'تذكّر القاعدة الأولى في الظلال: أنجز مهامك بهدوء… واجعل لحظة الإطلاق لا تُنسى.',
          en: 'First rule of the shadows: grind quietly… then make the finale unforgettable.',
        },
        choices: [
          {
            id: 'cid_c1',
            label: { ar: 'أستعد للضربة الذرية وسط الظلال', en: 'Charge the Atomic finale in the dark' },
            tone: 'hype',
            reply: { ar: 'رائع جداً! هكذا يُكتب مشهد النهاية الأسطوري!', en: 'Magnificent! Pure main-character finale energy!' },
            bondXp: 28,
            comboGain: 38,
            nextNodeId: 'cid_2',
          },
          {
            id: 'cid_c2',
            label: { ar: 'أتصرف كشخص عادي نهاراً وأتطور ليلاً', en: 'Stay low-key by day, level up at night' },
            tone: 'witty',
            reply: { ar: 'تلميذ بارع! لا أحد يتوقع قفزتك حتى تقف في القمة!', en: 'A master of eminence! Nobody sees the leap until you own the throne.' },
            bondXp: 32,
            comboGain: 26,
            goldGain: 30,
            nextNodeId: 'cid_2',
          },
        ],
      },
      cid_2: {
        id: 'cid_2',
        prompt: {
          ar: 'الأضواء خفتت… القمر القرمزي مكتمل. ما جملتك الختامية؟',
          en: 'The lights dim… the crimson moon peaks. Your closing line?',
        },
        choices: [
          {
            id: 'cid_2a',
            label: { ar: 'أنا ذري — I AM ATOMIC!', en: 'I AM ATOMIC!' },
            tone: 'hype',
            reply: { ar: 'هممم… قشعريرة! خذ كامل طاقة الكومبو الآن!', en: 'Chills… absolute chills. Take the full combo charge!' },
            bondXp: 30,
            comboGain: 42,
          },
          {
            id: 'cid_2b',
            label: { ar: 'نجمع غنائم الخفاء ونمضي بهدوء', en: 'Slip away with shadow loot cleanly' },
            tone: 'calm',
            reply: { ar: 'انسيابية مثالية. إليك مكافأة خزينة حديقة الظل.', en: 'Flawless exit. Shadow Garden treasury delivers.' },
            bondXp: 28,
            comboGain: 20,
            goldGain: 50,
          },
        ],
      },
    },
  },
  ally_jinwoo: {
    allyId: 'ally_jinwoo',
    ultimateName: { ar: 'انهض! جيش الظلال', en: 'Arise: Shadow Army' },
    ultimateTagline: { ar: 'يستدعي جيش الظلال لضربة جماعية أسطورية تسحق الزعيم!', en: 'Summons an S-Rank legion delivering a crushing synchronized strike!' },
    ultimateBaseDamage: 320,
    ultimateColor: '#a855f7',
    bondPerkByRank: { ar: '+12% قوة صياد رتبة S لكل رتبة رابطة', en: '+12% S-Rank monarch strike per bond rank' },
    rootNodeId: 'jin_1',
    nodes: {
      jin_1: {
        id: 'jin_1',
        prompt: {
          ar: 'مهمتك اليومية جاهزة. تذكّر: كل صياد رتبة S بدأ من المستوى 1 بلا استثناء.',
          en: 'Your daily quest is waiting. Every S-Rank hunter started from Lv.1 without excuses.',
        },
        choices: [
          {
            id: 'jin_c1',
            label: { ar: 'انهض! سنكسر هذه البوابة اليوم', en: 'Arise! We clear this gate today' },
            tone: 'hype',
            reply: { ar: 'ممتاز. سأقود الخط الأمامي معك حتى سقوط الزعيم.', en: 'Good. I will hold the vanguard until the boss falls.' },
            bondXp: 30,
            comboGain: 38,
            nextNodeId: 'jin_2',
          },
          {
            id: 'jin_c2',
            label: { ar: 'خطة صامتة لرفع الرتبة بأمان', en: 'Steady grind to secure our rank safely' },
            tone: 'tactical',
            reply: { ar: 'ذكي. الثبات يتفوق على الاندفاع كل مرة.', en: 'Smart. Discipline beats reckless rushing every time.' },
            bondXp: 32,
            comboGain: 24,
            goldGain: 30,
            nextNodeId: 'jin_2',
          },
        ],
      },
      jin_2: {
        id: 'jin_2',
        prompt: {
          ar: 'بوابة الزعيم ترتجف… كيف نوجه جيش الظلال؟',
          en: 'The boss gate trembles. How do we command the Shadow Army?',
        },
        choices: [
          {
            id: 'jin_2a',
            label: { ar: 'هجوم شامل بكل الطاقة!', en: 'All-out synchronized army rush!' },
            tone: 'hype',
            reply: { ar: 'انهضوا! مقياس الكومبو جاهز لإمطار الضرر.', en: 'Arise! The combo gauge blazes—unleash it!' },
            bondXp: 28,
            comboGain: 40,
          },
          {
            id: 'jin_2b',
            label: { ar: 'استرداد الغنائم والترقية السريعة', en: 'Harvest dungeon loot efficiently' },
            tone: 'tactical',
            reply: { ar: 'تم جمع الغنائم كاملة بدون خدش.', en: 'Loot swept clean without a scratch.' },
            bondXp: 30,
            comboGain: 20,
            goldGain: 55,
          },
        ],
      },
    },
  },
};

export function getAllyDepthProfile(ally: AnimeAlly): AllyDepthProfile {
  if (CORE_ALLY_DEPTH[ally.id]) return CORE_ALLY_DEPTH[ally.id];
  const ultTitle: BiText = ally.skillName || { ar: `ضربة ${ally.name.ar} القصوى`, en: `${ally.name.en} Finale` };
  return {
    allyId: ally.id,
    ultimateName: ultTitle,
    ultimateTagline: { ar: 'هجمة مشتركة فائقة تزداد قوتها مع مستوى رابطتك.', en: 'Joint burst attack scaling directly with your bond rank.' },
    ultimateBaseDamage: Math.max(210, ally.strikePower * 8),
    ultimateColor: ally.accentColor,
    bondPerkByRank: { ar: '+12% ضرر تلقائي لكل رتبة رابطة', en: '+12% auto-attack power per bond rank' },
    rootNodeId: 'fb_1',
    nodes: {
      fb_1: {
        id: 'fb_1',
        prompt: {
          ar: `${ally.advicePool[0]?.ar || 'جاهز للجولة التالية؟'} كيف نتحرك اليوم؟`,
          en: `${ally.advicePool[0]?.en || 'Ready for the next round?'} How are we moving today?`,
        },
        choices: [
          {
            id: 'fb_c1',
            label: { ar: 'اضرب معي البوس وشحّن الكومبو!', en: 'Strike the boss & charge our combo!' },
            tone: 'hype',
            reply: { ar: 'هذا ما انتظرته! سأرفع طاقة الهجمة القصوى فوراً.', en: 'That is the spirit! Supercharging our ultimate meter now.' },
            bondXp: 26,
            comboGain: 34,
          },
          {
            id: 'fb_c2',
            label: { ar: 'رتّب خطة هادئة ومتوازنة لهذا اليوم', en: 'Build a calm, steady plan for today' },
            tone: 'calm',
            reply: { ar: 'أحسنت. الاستمرارية الهادئة تصنع أعظم الأبطال.', en: 'Well said. Calm consistency forges the strongest heroes.' },
            bondXp: 30,
            comboGain: 22,
            goldGain: 30,
          },
        ],
      },
    },
  };
}

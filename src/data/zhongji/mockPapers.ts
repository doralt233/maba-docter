import type { ZhongjiMockPaper } from '../../types/zhongji';

/** 10 套学校原版 40 分按章测试卷（限时 30 分钟，32 分过关） */
export const ZHONGJI_MOCK_PAPERS: ZhongjiMockPaper[] = [
  {
    "id": "mock-zj-ch0",
    "chapterId": "zj-ch0",
    "order": 0,
    "title": "绪论测试",
    "scope": "绪论 · 中医学理论体系的形成与特点",
    "difficulty": "基础",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch0-s1",
      "zj-ch0-s2",
      "zj-ch0-s3",
      "zj-ch0-s4",
      "zj-ch0-s5",
      "zj-ch0-s6"
    ],
    "multiIds": [
      "zj-ch0-m1",
      "zj-ch0-m2",
      "zj-ch0-m3"
    ],
    "fillIds": [
      "zj-ch0-f1",
      "zj-ch0-f2",
      "zj-ch0-f3",
      "zj-ch0-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch0-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "辨证论治",
        "maxScore": 3,
        "keyPoints": [
          "将四诊所收集的资料，运用中医理论分析综合，辨清病因、病位、病性及邪正关系，概括为证候并据证立法处方的过程。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch0-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "同病异治",
        "maxScore": 3,
        "keyPoints": [
          "同一种疾病，因发病阶段、证候不同而采用不同治法。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch0-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述病、证、症的区别。",
        "maxScore": 8,
        "keyPoints": [
          "病：有特定病因、发病形式、病机与转归的完整病理过程。",
          "证：疾病某一阶段的病理本质概括，含病因、病位、病性、病势。",
          "症：症状与体征，是病与证的外在表现，也是辨证的依据。"
        ],
        "scoringRule": "病、证、症各 2 分，举例或说明三者关系 2 分。"
      },
      {
        "id": "zj-ch0-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述中医学理论体系的主要特点。",
        "maxScore": 10,
        "keyPoints": [
          "整体观念：关于人体自身完整性及人与自然环境、社会环境统一性、联系性的认识；",
          "其内涵包括五脏一体观、形神一体观、天人相应、人与社会统一；",
          "辨证论治：辨清病因病位病性，概括为证，据证立法处方；",
          "体现为同病异治与异病同治，并以辨证与辨病相结合为原则。"
        ],
        "scoringRule": "整体观念 5 分（三层内涵各 1 分，举例 2 分），辨证论治 5 分（定义 2 分、同病异治与异病同治各 1.5 分）。"
      }
    ]
  },
  {
    "id": "mock-zj-ch1",
    "chapterId": "zj-ch1",
    "order": 1,
    "title": "第一章测试",
    "scope": "第一章 · 中医学的哲学基础",
    "difficulty": "重点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch1-s1",
      "zj-ch1-s2",
      "zj-ch1-s3",
      "zj-ch1-s4",
      "zj-ch1-s5",
      "zj-ch1-s6"
    ],
    "multiIds": [
      "zj-ch1-m1",
      "zj-ch1-m2",
      "zj-ch1-m3"
    ],
    "fillIds": [
      "zj-ch1-f1",
      "zj-ch1-f2",
      "zj-ch1-f3",
      "zj-ch1-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch1-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "阴阳",
        "maxScore": 3,
        "keyPoints": [
          "对自然界相互关联的某些事物或现象对立双方属性的概括。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch1-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "相乘",
        "maxScore": 3,
        "keyPoints": [
          "五行中某一行对其所胜一行的过度克制，多因克制太过或被克者虚弱所致。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch1-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述五行相乘与相侮的区别。",
        "maxScore": 8,
        "keyPoints": [
          "相乘：按相克方向过度克制，如木旺乘土；",
          "相侮：逆相克方向反向克制，即“反克”，如木旺侮金；",
          "成因：相乘多因克者太过或受克者虚，相侮多因一方过强或另一方虚弱。"
        ],
        "scoringRule": "含义各 3 分，方向相反 1 分，成因或举例 1 分。"
      },
      {
        "id": "zj-ch1-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述阴阳学说的基本内容及其在中医学中的应用。",
        "maxScore": 10,
        "keyPoints": [
          "基本内容五点：对立制约、互根互用、交感互藏、消长平衡、相互转化；",
          "说明组织结构与生理功能：“阴平阳秘，精神乃治”；",
          "说明病理：偏胜、偏衰、互损、格拒、亡失；",
          "指导诊断：“察色按脉，先别阴阳”；指导治疗：损其偏盛、补其偏衰；",
          "归纳药性：四气、五味、升降浮沉的阴阳属性。"
        ],
        "scoringRule": "五点内容 4 分（每点 0.8），应用六个方面各 1 分。"
      }
    ]
  },
  {
    "id": "mock-zj-ch2",
    "chapterId": "zj-ch2",
    "order": 2,
    "title": "第二章测试",
    "scope": "第二章 · 藏象",
    "difficulty": "重点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch2-s1",
      "zj-ch2-s2",
      "zj-ch2-s3",
      "zj-ch2-s4",
      "zj-ch2-s5",
      "zj-ch2-s6"
    ],
    "multiIds": [
      "zj-ch2-m1",
      "zj-ch2-m2",
      "zj-ch2-m3"
    ],
    "fillIds": [
      "zj-ch2-f1",
      "zj-ch2-f2",
      "zj-ch2-f3",
      "zj-ch2-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch2-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "藏象",
        "maxScore": 3,
        "keyPoints": [
          "藏于体内的脏腑及其表现于外的生理病理征象，以及与自然界相通应的事物和现象。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch2-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "奇恒之腑",
        "maxScore": 3,
        "keyPoints": [
          "脑、髓、骨、脉、胆、女子胞的合称，形态中空似腑而功能藏精气似脏。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch2-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述脾的生理功能。",
        "maxScore": 8,
        "keyPoints": [
          "主运化：运化谷食以化生气血，运化水饮以转输津液，为气血生化之源、后天之本；",
          "主升举：升清以上输精微，升举内脏以维系位置；",
          "主统血：统摄血液在脉中运行而不外逸，赖脾气之固摄。"
        ],
        "scoringRule": "运化 3 分，升举 2 分，统血 3 分（合计 8 分）。漏“升举”扣 2 分。"
      },
      {
        "id": "zj-ch2-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述肝主疏泄的生理作用及其临床意义。",
        "maxScore": 10,
        "keyPoints": [
          "调畅气机：肝气条达则脏腑气机升降有序；",
          "促进血液运行与津液代谢：气行则血行、气行则水行；",
          "促进脾胃运化与胆汁分泌排泄：助脾升胃降；",
          "调畅情志：肝郁则抑郁，肝火则易怒；",
          "调节生殖功能：疏泄精液、调理冲任。"
        ],
        "scoringRule": "五个方面各 2 分；每点须联系临床（如肝郁致胸闷胁胀、月经不调），未联系者该点减半。"
      }
    ]
  },
  {
    "id": "mock-zj-ch3",
    "chapterId": "zj-ch3",
    "order": 3,
    "title": "第三章测试",
    "scope": "第三章 · 精、气、血、津液、神",
    "difficulty": "重点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch3-s1",
      "zj-ch3-s2",
      "zj-ch3-s3",
      "zj-ch3-s4",
      "zj-ch3-s5",
      "zj-ch3-s6"
    ],
    "multiIds": [
      "zj-ch3-m1",
      "zj-ch3-m2",
      "zj-ch3-m3"
    ],
    "fillIds": [
      "zj-ch3-f1",
      "zj-ch3-f2",
      "zj-ch3-f3",
      "zj-ch3-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch3-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "气机",
        "maxScore": 3,
        "keyPoints": [
          "气的升降出入运动，是气运动的基本形式。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch3-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "津液",
        "maxScore": 3,
        "keyPoints": [
          "人体一切正常水液的总称，清稀者为津，稠厚者为液。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch3-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述气的生理功能。",
        "maxScore": 8,
        "keyPoints": [
          "推动与调控：推动生长发育、脏腑功能与血液津液运行，并调控以防亢奋；",
          "温煦与凉润：维持体温与脏腑功能，制约过亢以防燥热；",
          "防御：护卫肌表，抵御外邪（主要由卫气实现）；",
          "固摄：摄血、摄汗、摄津、摄精，固护内脏位置；",
          "中介：传递信息，维系脏腑形体整体联系。"
        ],
        "scoringRule": "五点各 1.6 分，共 8 分；漏“中介”者扣 1.6 分。"
      },
      {
        "id": "zj-ch3-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述气与血的关系及其临床意义。",
        "maxScore": 10,
        "keyPoints": [
          "气为血之帅：气能生血（气化生血，气虚则血虚，治以补气生血）；",
          "气能行血（气行则血行，气滞则血瘀，治以行气活血）；",
          "气能摄血（气固摄血液，气虚则出血，治以补气摄血）；",
          "血为气之母：血能养气、血能载气，血脱则气随血脱，治以益气固脱；",
          "临床：当归补血汤补气生血，补阳还五汤补气行血，独参汤益气固脱。"
        ],
        "scoringRule": "气为血之帅 6 分（三点各 2 分），血为气之母 2 分，临床举例 2 分。"
      }
    ]
  },
  {
    "id": "mock-zj-ch4",
    "chapterId": "zj-ch4",
    "order": 4,
    "title": "第四章测试",
    "scope": "第四章 · 经络",
    "difficulty": "基础",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch4-s1",
      "zj-ch4-s2",
      "zj-ch4-s3",
      "zj-ch4-s4",
      "zj-ch4-s5",
      "zj-ch4-s6"
    ],
    "multiIds": [
      "zj-ch4-m1",
      "zj-ch4-m2",
      "zj-ch4-m3"
    ],
    "fillIds": [
      "zj-ch4-f1",
      "zj-ch4-f2",
      "zj-ch4-f3",
      "zj-ch4-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch4-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "经络",
        "maxScore": 3,
        "keyPoints": [
          "经脉与络脉的总称，是运行全身气血、联络脏腑肢节、沟通上下内外的通路。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch4-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "奇经八脉",
        "maxScore": 3,
        "keyPoints": [
          "督、任、冲、带、阴跷、阳跷、阴维、阳维八条经脉的合称，不直接隶属脏腑、无表里配偶。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch4-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述十二经脉的走向与交接规律。",
        "maxScore": 8,
        "keyPoints": [
          "走向：手三阴从胸走手，手三阳从手走头；",
          "足三阳从头走足，足三阴从足走腹（胸）；",
          "交接：相表里的阴阳经在四肢末端交接；",
          "同名阳经在头面部交接；相互衔接的阴经在胸中交接。"
        ],
        "scoringRule": "走向 4 分（四句各 1 分），交接 4 分（三处各 1.3 分）。"
      },
      {
        "id": "zj-ch4-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述经络的生理功能及其临床应用。",
        "maxScore": 10,
        "keyPoints": [
          "沟通联系：内属脏腑、外络肢节，使人体成为有机整体；",
          "运输气血：运行气血、濡养周身；",
          "感应传导：传递针刺等刺激与信息；",
          "调节机能：协调阴阳、调整虚实；",
          "应用：阐释病理（循经传注、内脏病变反映于体表）、指导诊断（循经辨证、压痛点）、指导治疗（针灸推拿取穴、药物归经与引经报使）。"
        ],
        "scoringRule": "四项功能各 1.5 分，临床三方面共 4 分。"
      }
    ]
  },
  {
    "id": "mock-zj-ch5",
    "chapterId": "zj-ch5",
    "order": 5,
    "title": "第五章测试",
    "scope": "第五章 · 体质",
    "difficulty": "了解",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch5-s1",
      "zj-ch5-s2",
      "zj-ch5-s3",
      "zj-ch5-s4",
      "zj-ch5-s5",
      "zj-ch5-s6"
    ],
    "multiIds": [
      "zj-ch5-m1",
      "zj-ch5-m2",
      "zj-ch5-m3"
    ],
    "fillIds": [
      "zj-ch5-f1",
      "zj-ch5-f2",
      "zj-ch5-f3",
      "zj-ch5-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch5-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "体质",
        "maxScore": 3,
        "keyPoints": [
          "人体在先天禀赋和后天获得基础上形成的形态结构、生理功能和心理状态方面综合的、相对稳定的固有特质。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch5-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "从化",
        "maxScore": 3,
        "keyPoints": [
          "病邪侵入人体后，随体质差异而发生性质转化的现象，如偏阳质易从热化、偏阴质易从寒化。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch5-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述体质的概念及其形成因素。",
        "maxScore": 8,
        "keyPoints": [
          "概念：在先天禀赋和后天获得基础上形成的形态结构、生理功能与心理状态方面综合的、相对稳定的固有特质；",
          "先天因素：父母禀赋、种族遗传、胎养胎教；",
          "后天因素：饮食营养、劳逸起居、情志活动、地理环境、疾病损伤、年龄与性别。"
        ],
        "scoringRule": "概念 4 分，先天 1.5 分，后天 2.5 分。"
      },
      {
        "id": "zj-ch5-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述体质学说在临床中的应用。",
        "maxScore": 10,
        "keyPoints": [
          "说明个体对某些病因的易感性；",
          "阐释发病原理：体质决定是否发病及发病类型；",
          "解释病理变化：从化现象，偏阳质易从热化、偏阴质易从寒化；",
          "指导辨证：体质是辨证的重要依据；",
          "指导治疗：因人制宜，虚则补之、实者泻之，并注意体质对药物耐受的差异；",
          "指导养生与治未病。"
        ],
        "scoringRule": "六点各 1.5 分，须举例（如肥人多痰湿、瘦人多火）方可得满分。"
      }
    ]
  },
  {
    "id": "mock-zj-ch6",
    "chapterId": "zj-ch6",
    "order": 6,
    "title": "第六章测试",
    "scope": "第六章 · 病因",
    "difficulty": "重点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch6-s1",
      "zj-ch6-s2",
      "zj-ch6-s3",
      "zj-ch6-s4",
      "zj-ch6-s5",
      "zj-ch6-s6"
    ],
    "multiIds": [
      "zj-ch6-m1",
      "zj-ch6-m2",
      "zj-ch6-m3"
    ],
    "fillIds": [
      "zj-ch6-f1",
      "zj-ch6-f2",
      "zj-ch6-f3",
      "zj-ch6-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch6-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "六淫",
        "maxScore": 3,
        "keyPoints": [
          "风、寒、暑、湿、燥、火六种外感病邪的统称。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch6-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "痰饮",
        "maxScore": 3,
        "keyPoints": [
          "水液代谢障碍所形成的病理产物，稠浊者为痰，清稀者为饮，又为继发性病因。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch6-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述湿邪的性质与致病特点。",
        "maxScore": 8,
        "keyPoints": [
          "湿为阴邪，易阻遏气机、损伤阳气，最易困脾；",
          "湿性重浊：头身困重，分泌物秽浊；",
          "湿性黏滞：症状黏腻、病程缠绵、反复难愈；",
          "湿性趋下，易袭阴位：下肢水肿、带下、淋浊。"
        ],
        "scoringRule": "四点各 2 分；每点须有表现，只有标题无表现者减半。"
      },
      {
        "id": "zj-ch6-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述风、湿、火三邪的性质与致病特点。",
        "maxScore": 10,
        "keyPoints": [
          "风：轻扬开泄、善行数变、主动、为百病之长，见汗出恶风、游走性疼痛、瘙痒、抽搐；",
          "湿：阴邪伤阳、重浊、黏滞、趋下，见头身困重、胸闷脘痞、便溏、带下、缠绵难愈；",
          "火（热）：阳邪炎上、易扰心神、易伤津耗气、易生风动血、易致肿疡；",
          "三者关系：风为百病之长，常为诸邪先导；湿可从热化而为湿热，火可生风。",
          "临床辨证要点：风以“动”为特征，湿以“重、浊、黏”为特征，火以“热、燥、上炎”为特征。"
        ],
        "scoringRule": "三邪各 3 分（性质 1.5、表现 1.5），三者关系或辨证要点 1 分。"
      }
    ]
  },
  {
    "id": "mock-zj-ch7",
    "chapterId": "zj-ch7",
    "order": 7,
    "title": "第七章测试",
    "scope": "第七章 · 发病",
    "difficulty": "基础",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch7-s1",
      "zj-ch7-s2",
      "zj-ch7-s3",
      "zj-ch7-s4",
      "zj-ch7-s5",
      "zj-ch7-s6"
    ],
    "multiIds": [
      "zj-ch7-m1",
      "zj-ch7-m2",
      "zj-ch7-m3"
    ],
    "fillIds": [
      "zj-ch7-f1",
      "zj-ch7-f2",
      "zj-ch7-f3",
      "zj-ch7-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch7-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "正气",
        "maxScore": 3,
        "keyPoints": [
          "人体自身的调节能力、抗病能力与康复能力，是发病的内在根据。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch7-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "伏而后发",
        "maxScore": 3,
        "keyPoints": [
          "感邪后邪气伏藏于内，经过一段时间或在诱因作用下才发病，如“冬伤于寒，春必病温”。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch7-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述发病的基本原理。",
        "maxScore": 8,
        "keyPoints": [
          "正气不足是发病的内在根据：“邪之所凑，其气必虚”；",
          "邪气是发病的重要条件：疫疠、外伤等可单独致病；",
          "邪正相搏是发病的基本原理：正胜邪却则不病，邪胜正却则发病；",
          "正气充盛则“邪不可干”，故养生重在扶正。"
        ],
        "scoringRule": "三点各 2.5 分，引原文或联系养生 0.5 分。"
      },
      {
        "id": "zj-ch7-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述正气与邪气在发病中的关系及其临床意义。",
        "maxScore": 10,
        "keyPoints": [
          "正气不足是内在根据，决定发病与否及发病类型；",
          "邪气是重要条件，决定病证性质与轻重；",
          "邪正相搏决定发病与转归：正胜邪退则愈，邪胜正衰则危；",
          "临床意义：未病先防重在扶正避邪；既病之后扶正祛邪并用；",
          "如虚人感冒，治当益气解表，不可单纯发散。"
        ],
        "scoringRule": "关系 6 分（正气 2、邪气 2、相搏 2），临床意义 4 分（须举例）。"
      }
    ]
  },
  {
    "id": "mock-zj-ch8",
    "chapterId": "zj-ch8",
    "order": 8,
    "title": "第八章测试",
    "scope": "第八章 · 病机",
    "difficulty": "难点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch8-s1",
      "zj-ch8-s2",
      "zj-ch8-s3",
      "zj-ch8-s4",
      "zj-ch8-s5",
      "zj-ch8-s6"
    ],
    "multiIds": [
      "zj-ch8-m1",
      "zj-ch8-m2",
      "zj-ch8-m3"
    ],
    "fillIds": [
      "zj-ch8-f1",
      "zj-ch8-f2",
      "zj-ch8-f3",
      "zj-ch8-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch8-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "病机",
        "maxScore": 3,
        "keyPoints": [
          "疾病发生、发展与变化的内在机理。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch8-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "阴阳格拒",
        "maxScore": 3,
        "keyPoints": [
          "阴寒盛极于内而逼阳于外，或阳热盛极于内而拒阴于外，出现真寒假热或真热假寒的病理状态。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch8-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述邪正盛衰与虚实变化。",
        "maxScore": 8,
        "keyPoints": [
          "实：邪气亢盛而正气未衰，“邪气盛则实”；",
          "虚：正气不足，“精气夺则虚”；",
          "虚实错杂：虚中夹实、实中夹虚；虚实转化：由实转虚、因虚致实；",
          "虚实真假：真实假虚“大实有羸状”，真虚假实“至虚有盛候”。"
        ],
        "scoringRule": "虚、实各 2 分，错杂与转化 2 分，真假 2 分。"
      },
      {
        "id": "zj-ch8-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述阴阳失调的基本形式及其临床意义。",
        "maxScore": 10,
        "keyPoints": [
          "阴阳偏胜：阳胜则热（实热）、阴胜则寒（实寒），治以热者寒之、寒者热之；",
          "阴阳偏衰：阳虚则寒（虚寒）、阴虚则热（虚热），治以益火之源、壮水之主；",
          "阴阳互损：阴损及阳、阳损及阴，治以阴阳双补；",
          "阴阳格拒：阴盛格阳（真寒假热，热因热用）、阳盛格阴（真热假寒，寒因寒用）；",
          "阴阳亡失：亡阴、亡阳，治以救阴生津、回阳固脱。"
        ],
        "scoringRule": "五型各 1.6 分，每型须写表现与治法，缺一减半；举例恰当者加满。"
      }
    ]
  },
  {
    "id": "mock-zj-ch9",
    "chapterId": "zj-ch9",
    "order": 9,
    "title": "第九章测试",
    "scope": "第九章 · 防治原则",
    "difficulty": "重点",
    "durationMinutes": 30,
    "totalScore": 40,
    "passScore": 32,
    "singleIds": [
      "zj-ch9-s1",
      "zj-ch9-s2",
      "zj-ch9-s3",
      "zj-ch9-s4",
      "zj-ch9-s5",
      "zj-ch9-s6"
    ],
    "multiIds": [
      "zj-ch9-m1",
      "zj-ch9-m2",
      "zj-ch9-m3"
    ],
    "fillIds": [
      "zj-ch9-f1",
      "zj-ch9-f2",
      "zj-ch9-f3",
      "zj-ch9-f4"
    ],
    "subjectives": [
      {
        "id": "zj-ch9-term1",
        "type": "term",
        "label": "名词解释 1",
        "prompt": "正治",
        "maxScore": 3,
        "keyPoints": [
          "逆病证性质而治，即“寒者热之，热者寒之，虚则补之，实则泻之”。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch9-term2",
        "type": "term",
        "label": "名词解释 2",
        "prompt": "反治",
        "maxScore": 3,
        "keyPoints": [
          "顺从病证假象而治，包括热因热用、寒因寒用、塞因塞用、通因通用。"
        ],
        "scoringRule": "核心定义与关键术语准确得满分（3 分）"
      },
      {
        "id": "zj-ch9-short1",
        "type": "short",
        "label": "简答题",
        "prompt": "简述正治与反治的区别。",
        "maxScore": 8,
        "keyPoints": [
          "正治：逆病证性质而治，适用于本质与表象一致的病证；",
          "具体为寒者热之、热者寒之、虚则补之、实则泻之；",
          "反治：顺从病证假象而治，适用于本质与表象不一致的病证；",
          "具体为热因热用、寒因寒用、塞因塞用、通因通用。"
        ],
        "scoringRule": "含义各 2 分，具体方法各 1.5 分，适用范围 1 分。"
      },
      {
        "id": "zj-ch9-essay1",
        "type": "essay",
        "label": "论述题",
        "prompt": "试述“标本缓急”与“三因制宜”的临床意义。",
        "maxScore": 10,
        "keyPoints": [
          "标本：病因为本、症状为标；正气为本、邪气为标；先病为本、后病为标；",
          "缓急：急则治其标（如大出血先止血），缓则治其本（血止后补虚），标本并重则兼治；",
          "因时制宜：按季节用药，“用寒远寒，用凉远凉，用温远温，用热远热”；",
          "因地制宜：西北燥寒多温散，东南湿热多清化；",
          "因人制宜：老人慎峻猛，小儿慎大寒大热，妇人经孕产期慎活血。"
        ],
        "scoringRule": "标本缓急 5 分（标本含义 2、三种处理 3），三因制宜 5 分（各 1.5，举例 0.5）。"
      }
    ]
  }
];

import type { ZhongjiQuizQuestion } from '../../types/zhongji';

/**
 * 《中医基础理论》120 道练习题库（全 10 章 × 每章 12 题）
 * - 完整收录《09_习题册_按章测试_中医基础理论》全部 90 道客观原题（60 单选 + 30 多选）
 * - 另 30 道根据校内复习资料改编，未核实原卷年份
 */
export const ZHONGJI_QUIZ_QUESTIONS: ZhongjiQuizQuestion[] = [
  {
    "id": "zj-ch0-s1",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "中医学理论体系形成的标志是",
    "options": [
      {
        "key": "A",
        "text": "《黄帝内经》问世"
      },
      {
        "key": "B",
        "text": "四大经典相继问世"
      },
      {
        "key": "C",
        "text": "《伤寒杂病论》成书"
      },
      {
        "key": "D",
        "text": "金元四大家形成"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "《黄帝内经》《难经》《伤寒杂病论》《神农本草经》四大经典相继问世，标志着中医学理论体系的正式形成。"
  },
  {
    "id": "zj-ch0-s2",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "我国现存最早的针灸学专著是",
    "options": [
      {
        "key": "A",
        "text": "《黄帝内经》"
      },
      {
        "key": "B",
        "text": "《难经》"
      },
      {
        "key": "C",
        "text": "《针灸甲乙经》"
      },
      {
        "key": "D",
        "text": "《脉经》"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "晋代皇甫谧所著《针灸甲乙经》是我国现存最早的针灸学专著。"
  },
  {
    "id": "zj-ch0-s3",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "提出“卫气营血辨证”的医家是",
    "options": [
      {
        "key": "A",
        "text": "吴又可"
      },
      {
        "key": "B",
        "text": "叶天士"
      },
      {
        "key": "C",
        "text": "吴鞠通"
      },
      {
        "key": "D",
        "text": "薛生白"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "清代温病学家叶天士创立卫气营血辨证；吴鞠通创立三焦辨证。"
  },
  {
    "id": "zj-ch0-s4",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "被尊为“方书之祖”的著作是",
    "options": [
      {
        "key": "A",
        "text": "《黄帝内经》"
      },
      {
        "key": "B",
        "text": "《难经》"
      },
      {
        "key": "C",
        "text": "《伤寒杂病论》"
      },
      {
        "key": "D",
        "text": "《神农本草经》"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "东汉张仲景《伤寒杂病论》确立辨证论治原则，载方严谨有效，被尊为“方书之祖”。"
  },
  {
    "id": "zj-ch0-s5",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "“异病同治”的理论依据是",
    "options": [
      {
        "key": "A",
        "text": "病因相同"
      },
      {
        "key": "B",
        "text": "病位相同"
      },
      {
        "key": "C",
        "text": "证候相同"
      },
      {
        "key": "D",
        "text": "症状相同"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "中医治疗看的是“证”，不同疾病出现相同证候即可用同一治法，即“异病同治”。"
  },
  {
    "id": "zj-ch0-s6",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "下列各项中，属于“证”的是",
    "options": [
      {
        "key": "A",
        "text": "头痛"
      },
      {
        "key": "B",
        "text": "恶寒"
      },
      {
        "key": "C",
        "text": "肝阳上亢"
      },
      {
        "key": "D",
        "text": "感冒"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "头痛、恶寒是“症”，感冒是“病”，肝阳上亢概括了病位与病性，属于“证”。"
  },
  {
    "id": "zj-ch0-m1",
    "chapterId": "zj-ch0",
    "type": "multi_choice",
    "stem": "下列属于“四大经典”的有",
    "options": [
      {
        "key": "A",
        "text": "《黄帝内经》"
      },
      {
        "key": "B",
        "text": "《难经》"
      },
      {
        "key": "C",
        "text": "《伤寒杂病论》"
      },
      {
        "key": "D",
        "text": "《神农本草经》"
      },
      {
        "key": "E",
        "text": "《脉经》"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "中医“四大经典”指《黄帝内经》《难经》《伤寒杂病论》《神农本草经》；《脉经》为最早脉学专著，不在此列。"
  },
  {
    "id": "zj-ch0-m2",
    "chapterId": "zj-ch0",
    "type": "multi_choice",
    "stem": "属于“金元四大家”的医家有",
    "options": [
      {
        "key": "A",
        "text": "刘完素"
      },
      {
        "key": "B",
        "text": "张从正"
      },
      {
        "key": "C",
        "text": "李杲"
      },
      {
        "key": "D",
        "text": "朱震亨"
      },
      {
        "key": "E",
        "text": "叶天士"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "金元四大家：刘完素（寒凉派）、张从正（攻邪派）、李杲（补土派）、朱震亨（滋阴派）；叶天士为清代温病大家。"
  },
  {
    "id": "zj-ch0-m3",
    "chapterId": "zj-ch0",
    "type": "multi_choice",
    "stem": "整体观念包括",
    "options": [
      {
        "key": "A",
        "text": "人是一个有机整体"
      },
      {
        "key": "B",
        "text": "人与自然环境的统一性"
      },
      {
        "key": "C",
        "text": "人与社会环境的统一性"
      },
      {
        "key": "D",
        "text": "同病异治"
      },
      {
        "key": "E",
        "text": "辨证求因"
      }
    ],
    "answer": "ABC",
    "source": "按章测试原题",
    "analysis": "整体观念包括人体自身有机整体、人与自然环境统一、人与社会环境统一三个层面。"
  },
  {
    "id": "zj-ch0-e1",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "倡导“相火论”，治病以滋阴降火为主、后称为滋阴派的医家是",
    "options": [
      {
        "key": "A",
        "text": "刘完素"
      },
      {
        "key": "B",
        "text": "张从正"
      },
      {
        "key": "C",
        "text": "李杲"
      },
      {
        "key": "D",
        "text": "朱丹溪"
      }
    ],
    "answer": "D",
    "analysis": "朱震亨（号丹溪）倡导“阳常有余，阴常不足”与相火论，善用滋阴降火，为金元四大家之滋阴派。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch0-e2",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "人体整体统一性的形成，是以何者为中心的",
    "options": [
      {
        "key": "A",
        "text": "五脏"
      },
      {
        "key": "B",
        "text": "六腑"
      },
      {
        "key": "C",
        "text": "经络"
      },
      {
        "key": "D",
        "text": "气血"
      }
    ],
    "answer": "A",
    "analysis": "人体是以五脏为中心，配合六腑、联系五体官窍，通过经络贯通内外上下构成的有机整体。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch0-e3",
    "chapterId": "zj-ch0",
    "type": "single_choice",
    "stem": "中医治疗“必先岁气，无伐天和”，其意指用药必须注意",
    "options": [
      {
        "key": "A",
        "text": "四时气候的变化"
      },
      {
        "key": "B",
        "text": "昼夜晨昏的变化"
      },
      {
        "key": "C",
        "text": "地理环境"
      },
      {
        "key": "D",
        "text": "社会环境"
      }
    ],
    "answer": "A",
    "analysis": "“岁气”指四时气候变化，“必先岁气，无伐天和”强调顺应四时气候因时制宜。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch1-s1",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "“阴在内，阳之守也；阳在外，阴之使也”说明阴阳之间的",
    "options": [
      {
        "key": "A",
        "text": "对立制约"
      },
      {
        "key": "B",
        "text": "互根互用"
      },
      {
        "key": "C",
        "text": "消长平衡"
      },
      {
        "key": "D",
        "text": "相互转化"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "“阴在内，阳之守也；阳在外，阴之使也”说明阴精与阳气相互依存、相互为用，属阴阳互根互用。"
  },
  {
    "id": "zj-ch1-s2",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "“重阴必阳，重阳必阴”所说明的阴阳关系是",
    "options": [
      {
        "key": "A",
        "text": "对立制约"
      },
      {
        "key": "B",
        "text": "互根互用"
      },
      {
        "key": "C",
        "text": "消长平衡"
      },
      {
        "key": "D",
        "text": "相互转化"
      }
    ],
    "answer": "D",
    "source": "按章测试原题",
    "analysis": "“重阴必阳，重阳必阴”指阴阳发展到极点向其对立面转化，属阴阳相互转化。"
  },
  {
    "id": "zj-ch1-s3",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "阴虚不能制阳而致虚热，其治法应取",
    "options": [
      {
        "key": "A",
        "text": "热者寒之"
      },
      {
        "key": "B",
        "text": "寒者热之"
      },
      {
        "key": "C",
        "text": "阳病治阴"
      },
      {
        "key": "D",
        "text": "阴病治阳"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "阴虚不能制阳致虚热证，应补阴以制阳亢，即“阳病治阴”（壮水之主，以制阳光）。"
  },
  {
    "id": "zj-ch1-s4",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "五行中“土”的特性是",
    "options": [
      {
        "key": "A",
        "text": "曲直"
      },
      {
        "key": "B",
        "text": "炎上"
      },
      {
        "key": "C",
        "text": "稼穑"
      },
      {
        "key": "D",
        "text": "从革"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "五行特性：木曰曲直、火曰炎上、土爰稼穑、金曰从革、水曰润下。"
  },
  {
    "id": "zj-ch1-s5",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "肝气犯脾，从五行关系看属于",
    "options": [
      {
        "key": "A",
        "text": "母病及子"
      },
      {
        "key": "B",
        "text": "子病及母"
      },
      {
        "key": "C",
        "text": "相乘"
      },
      {
        "key": "D",
        "text": "相侮"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "肝属木、脾属土，木克土为正常，肝气犯脾属克制太过，即“木旺乘土”（相乘）。"
  },
  {
    "id": "zj-ch1-s6",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "“培土生金”法的理论基础是",
    "options": [
      {
        "key": "A",
        "text": "土生金"
      },
      {
        "key": "B",
        "text": "金生水"
      },
      {
        "key": "C",
        "text": "土克水"
      },
      {
        "key": "D",
        "text": "木克土"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "脾属土、肺属金，土生金，故补脾益肺称为“培土生金”。"
  },
  {
    "id": "zj-ch1-m1",
    "chapterId": "zj-ch1",
    "type": "multi_choice",
    "stem": "阴阳学说的基本内容包括",
    "options": [
      {
        "key": "A",
        "text": "对立制约"
      },
      {
        "key": "B",
        "text": "互根互用"
      },
      {
        "key": "C",
        "text": "交感互藏"
      },
      {
        "key": "D",
        "text": "消长平衡"
      },
      {
        "key": "E",
        "text": "相互转化"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "阴阳学说基本内容包含对立制约、互根互用、交感互藏、消长平衡、相互转化（及自和平衡）。"
  },
  {
    "id": "zj-ch1-m2",
    "chapterId": "zj-ch1",
    "type": "multi_choice",
    "stem": "下列事物或现象中，属于“阳”的有",
    "options": [
      {
        "key": "A",
        "text": "天"
      },
      {
        "key": "B",
        "text": "上"
      },
      {
        "key": "C",
        "text": "外"
      },
      {
        "key": "D",
        "text": "背"
      },
      {
        "key": "E",
        "text": "六腑"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "天、上、外、背、六腑皆具有轻清、向上、向外、亢奋、传化之性，均属阳。"
  },
  {
    "id": "zj-ch1-m3",
    "chapterId": "zj-ch1",
    "type": "multi_choice",
    "stem": "下列各项中，按五行归类属于“木”的有",
    "options": [
      {
        "key": "A",
        "text": "青色"
      },
      {
        "key": "B",
        "text": "酸味"
      },
      {
        "key": "C",
        "text": "怒"
      },
      {
        "key": "D",
        "text": "春"
      },
      {
        "key": "E",
        "text": "目"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "木行归类：青色、酸味、怒志、春季、目窍、肝胆、筋爪。"
  },
  {
    "id": "zj-ch1-e1",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "“泻南补北”的治法适用于",
    "options": [
      {
        "key": "A",
        "text": "肝火偏盛，肺失清肃"
      },
      {
        "key": "B",
        "text": "肾阴不足，心火偏旺"
      },
      {
        "key": "C",
        "text": "肝旺脾虚"
      },
      {
        "key": "D",
        "text": "脾虚湿盛"
      }
    ],
    "answer": "B",
    "analysis": "南属火（心），北属水（肾），泻南补北即泻心火、补肾水，用于心肾不交证。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch1-e2",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "属于阳的药味是",
    "options": [
      {
        "key": "A",
        "text": "酸"
      },
      {
        "key": "B",
        "text": "咸"
      },
      {
        "key": "C",
        "text": "淡"
      },
      {
        "key": "D",
        "text": "苦"
      }
    ],
    "answer": "C",
    "analysis": "药味阴阳归属：辛、甘、淡属阳；酸、苦、咸属阴。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch1-e3",
    "chapterId": "zj-ch1",
    "type": "single_choice",
    "stem": "由于土本身不足，导致木克土力量相对增强而使土更虚，称为",
    "options": [
      {
        "key": "A",
        "text": "木克土"
      },
      {
        "key": "B",
        "text": "木旺乘土"
      },
      {
        "key": "C",
        "text": "土侮木"
      },
      {
        "key": "D",
        "text": "土虚木乘"
      }
    ],
    "answer": "D",
    "analysis": "相乘成因分二：克者太强为木旺乘土，被克者太弱为土虚木乘。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch2-s1",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "主“纳气”的脏是",
    "options": [
      {
        "key": "A",
        "text": "肺"
      },
      {
        "key": "B",
        "text": "脾"
      },
      {
        "key": "C",
        "text": "肾"
      },
      {
        "key": "D",
        "text": "肝"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "肺主呼气、肾主纳气，肾气摄纳肺所吸清气以保持吸气深度。"
  },
  {
    "id": "zj-ch2-s2",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "主“统血”的脏是",
    "options": [
      {
        "key": "A",
        "text": "心"
      },
      {
        "key": "B",
        "text": "肝"
      },
      {
        "key": "C",
        "text": "脾"
      },
      {
        "key": "D",
        "text": "肺"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "脾气具有固摄统摄血液在脉中运行而不逸出脉外的功能，称脾主统血。"
  },
  {
    "id": "zj-ch2-s3",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "“朝百脉、主治节”是哪个脏的功能",
    "options": [
      {
        "key": "A",
        "text": "心"
      },
      {
        "key": "B",
        "text": "肺"
      },
      {
        "key": "C",
        "text": "脾"
      },
      {
        "key": "D",
        "text": "肝"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "全身血液通过百脉聚会于肺进行气体交换，且肺主治理调节呼吸、气机、血行与水液代谢。"
  },
  {
    "id": "zj-ch2-s4",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "被称为“君主之官”的脏是",
    "options": [
      {
        "key": "A",
        "text": "肝"
      },
      {
        "key": "B",
        "text": "心"
      },
      {
        "key": "C",
        "text": "脾"
      },
      {
        "key": "D",
        "text": "肺"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "《素问》称“心者，君主之官也，神明出焉”，统领五脏六腑。"
  },
  {
    "id": "zj-ch2-s5",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "“精血同源”所指的两脏关系是",
    "options": [
      {
        "key": "A",
        "text": "心与脾"
      },
      {
        "key": "B",
        "text": "肝与肾"
      },
      {
        "key": "C",
        "text": "脾与肾"
      },
      {
        "key": "D",
        "text": "肺与肾"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "肝藏血、肾藏精，精血互化互生，盛衰与共，称“精血同源”（肝肾同源）。"
  },
  {
    "id": "zj-ch2-s6",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "六腑中“主决断”的是",
    "options": [
      {
        "key": "A",
        "text": "胃"
      },
      {
        "key": "B",
        "text": "胆"
      },
      {
        "key": "C",
        "text": "三焦"
      },
      {
        "key": "D",
        "text": "膀胱"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "胆贮藏排泄胆汁且主决断，在精神思维中具判断决策作用。"
  },
  {
    "id": "zj-ch2-m1",
    "chapterId": "zj-ch2",
    "type": "multi_choice",
    "stem": "“肝主疏泄”的功能体现在",
    "options": [
      {
        "key": "A",
        "text": "调畅气机"
      },
      {
        "key": "B",
        "text": "促进血液运行"
      },
      {
        "key": "C",
        "text": "促进脾胃运化"
      },
      {
        "key": "D",
        "text": "调畅情志"
      },
      {
        "key": "E",
        "text": "调节生殖功能"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "肝主疏泄体现在调畅气机、促进血津运行、促进脾胃运化与胆汁排泄、调畅情志、调节生殖五方面。"
  },
  {
    "id": "zj-ch2-m2",
    "chapterId": "zj-ch2",
    "type": "multi_choice",
    "stem": "五脏与六腑的表里配合，正确的有",
    "options": [
      {
        "key": "A",
        "text": "心与小肠"
      },
      {
        "key": "B",
        "text": "肺与大肠"
      },
      {
        "key": "C",
        "text": "脾与胃"
      },
      {
        "key": "D",
        "text": "肝与胆"
      },
      {
        "key": "E",
        "text": "肾与三焦"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "五脏六腑表里配对：心—小肠、肺—大肠、脾—胃、肝—胆、肾—膀胱（三焦配心包，不配肾）。"
  },
  {
    "id": "zj-ch2-m3",
    "chapterId": "zj-ch2",
    "type": "multi_choice",
    "stem": "下列属于“奇恒之腑”的有",
    "options": [
      {
        "key": "A",
        "text": "脑"
      },
      {
        "key": "B",
        "text": "髓"
      },
      {
        "key": "C",
        "text": "骨"
      },
      {
        "key": "D",
        "text": "女子胞"
      },
      {
        "key": "E",
        "text": "三焦"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "奇恒之腑为脑、髓、骨、脉、胆、女子胞；三焦属于六腑而非奇恒之腑。"
  },
  {
    "id": "zj-ch2-e1",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "五脏化五液，脾在液为",
    "options": [
      {
        "key": "A",
        "text": "汗"
      },
      {
        "key": "B",
        "text": "涕"
      },
      {
        "key": "C",
        "text": "涎"
      },
      {
        "key": "D",
        "text": "唾"
      }
    ],
    "answer": "C",
    "analysis": "五脏化五液：心为汗、肺为涕、肝为泪、脾为涎、肾为唾。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch2-e2",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "明确提出“脑为元神之府”的明代医家是",
    "options": [
      {
        "key": "A",
        "text": "张景岳"
      },
      {
        "key": "B",
        "text": "李时珍"
      },
      {
        "key": "C",
        "text": "王清任"
      },
      {
        "key": "D",
        "text": "孙思邈"
      }
    ],
    "answer": "B",
    "analysis": "明代李时珍在《本草纲目》中明确提出“脑为元神之府”。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch2-e3",
    "chapterId": "zj-ch2",
    "type": "single_choice",
    "stem": "三焦生理特点概括为“上焦如雾，中焦如沤”，下焦为",
    "options": [
      {
        "key": "A",
        "text": "如渠"
      },
      {
        "key": "B",
        "text": "如渎"
      },
      {
        "key": "C",
        "text": "如渊"
      },
      {
        "key": "D",
        "text": "如池"
      }
    ],
    "answer": "B",
    "analysis": "《灵枢》概括三焦特点：上焦如雾、中焦如沤、下焦如渎（主排泄糟粕与尿液）。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch3-s1",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "推动人体生长发育与生殖的气是",
    "options": [
      {
        "key": "A",
        "text": "元气"
      },
      {
        "key": "B",
        "text": "宗气"
      },
      {
        "key": "C",
        "text": "营气"
      },
      {
        "key": "D",
        "text": "卫气"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "元气发于肾，通过三焦流行全身，是推动生长发育与生殖的原动力。"
  },
  {
    "id": "zj-ch3-s2",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "聚于胸中、司呼吸行气血的气是",
    "options": [
      {
        "key": "A",
        "text": "元气"
      },
      {
        "key": "B",
        "text": "宗气"
      },
      {
        "key": "C",
        "text": "营气"
      },
      {
        "key": "D",
        "text": "卫气"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "宗气积聚于胸中（膻中），走息道以司呼吸，贯心脉以行气血。"
  },
  {
    "id": "zj-ch3-s3",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "具有防御外邪、温养全身作用的气是",
    "options": [
      {
        "key": "A",
        "text": "元气"
      },
      {
        "key": "B",
        "text": "宗气"
      },
      {
        "key": "C",
        "text": "营气"
      },
      {
        "key": "D",
        "text": "卫气"
      }
    ],
    "answer": "D",
    "source": "按章测试原题",
    "analysis": "卫气行于脉外，具有防御外邪、温养全身、调控腠理开阖的功能。"
  },
  {
    "id": "zj-ch3-s4",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "“血者，神气也”说明血的何种功能",
    "options": [
      {
        "key": "A",
        "text": "濡养"
      },
      {
        "key": "B",
        "text": "化神"
      },
      {
        "key": "C",
        "text": "载气"
      },
      {
        "key": "D",
        "text": "生津"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "“血者，神气也”说明血液是人体精神意识思维活动的物质基础，即血的化神功能。"
  },
  {
    "id": "zj-ch3-s5",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "主宰水液代谢的脏是",
    "options": [
      {
        "key": "A",
        "text": "肺"
      },
      {
        "key": "B",
        "text": "脾"
      },
      {
        "key": "C",
        "text": "肾"
      },
      {
        "key": "D",
        "text": "肝"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "津液代谢虽与肺、脾、肾、三焦有关，但肾主水，为主宰全身水液代谢之脏。"
  },
  {
    "id": "zj-ch3-s6",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "“夺血者无汗”的理论依据是",
    "options": [
      {
        "key": "A",
        "text": "气能生血"
      },
      {
        "key": "B",
        "text": "津血同源"
      },
      {
        "key": "C",
        "text": "气能摄血"
      },
      {
        "key": "D",
        "text": "精血同源"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "汗由津液所化，津血同源，故大出血者不可发汗，大汗者不可放血。"
  },
  {
    "id": "zj-ch3-m1",
    "chapterId": "zj-ch3",
    "type": "multi_choice",
    "stem": "气的生理功能包括",
    "options": [
      {
        "key": "A",
        "text": "推动与调控"
      },
      {
        "key": "B",
        "text": "温煦与凉润"
      },
      {
        "key": "C",
        "text": "防御"
      },
      {
        "key": "D",
        "text": "固摄"
      },
      {
        "key": "E",
        "text": "中介"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "气的五大生理功能为推动与调控、温煦与凉润、防御、固摄、中介。"
  },
  {
    "id": "zj-ch3-m2",
    "chapterId": "zj-ch3",
    "type": "multi_choice",
    "stem": "“气为血之帅”包括",
    "options": [
      {
        "key": "A",
        "text": "气能生血"
      },
      {
        "key": "B",
        "text": "气能行血"
      },
      {
        "key": "C",
        "text": "气能摄血"
      },
      {
        "key": "D",
        "text": "血能载气"
      },
      {
        "key": "E",
        "text": "血能养气"
      }
    ],
    "answer": "ABC",
    "source": "按章测试原题",
    "analysis": "“气为血之帅”指气能生血、气能行血、气能摄血；血能载气、血能养气属“血为气之母”。"
  },
  {
    "id": "zj-ch3-m3",
    "chapterId": "zj-ch3",
    "type": "multi_choice",
    "stem": "与津液代谢密切相关的脏腑有",
    "options": [
      {
        "key": "A",
        "text": "脾"
      },
      {
        "key": "B",
        "text": "肺"
      },
      {
        "key": "C",
        "text": "肾"
      },
      {
        "key": "D",
        "text": "肝"
      },
      {
        "key": "E",
        "text": "三焦"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "津液生成输布排泄以脾、肺、肾为主，并赖肝主疏泄调畅气机与三焦水道通行。"
  },
  {
    "id": "zj-ch3-e1",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "“五神脏”中，脾所藏之神是",
    "options": [
      {
        "key": "A",
        "text": "神"
      },
      {
        "key": "B",
        "text": "魂"
      },
      {
        "key": "C",
        "text": "魄"
      },
      {
        "key": "D",
        "text": "意"
      }
    ],
    "answer": "D",
    "analysis": "五神脏归属：心藏神、肺藏魄、肝藏魂、脾藏意、肾藏志。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch3-e2",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "被称为“生气之源”的脏腑是",
    "options": [
      {
        "key": "A",
        "text": "肾"
      },
      {
        "key": "B",
        "text": "脾胃"
      },
      {
        "key": "C",
        "text": "肺"
      },
      {
        "key": "D",
        "text": "心"
      }
    ],
    "answer": "B",
    "analysis": "气的生成：肾为生气之根，脾胃为生气之源，肺为生气之主。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch3-e3",
    "chapterId": "zj-ch3",
    "type": "single_choice",
    "stem": "大出血时采用独参汤益气固脱，其理论依据是",
    "options": [
      {
        "key": "A",
        "text": "气能生血"
      },
      {
        "key": "B",
        "text": "气能行血"
      },
      {
        "key": "C",
        "text": "血能载气"
      },
      {
        "key": "D",
        "text": "津能载气"
      }
    ],
    "answer": "C",
    "analysis": "血为气之母（血能载气），大出血易致气随血脱，故当急用独参汤益气固脱。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch4-s1",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "足三阳经的走向是",
    "options": [
      {
        "key": "A",
        "text": "从足走腹"
      },
      {
        "key": "B",
        "text": "从头走足"
      },
      {
        "key": "C",
        "text": "从手走头"
      },
      {
        "key": "D",
        "text": "从胸走手"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "十二经脉走向：手三阴从胸走手，手三阳从手走头，足三阳从头走足，足三阴从足走腹（胸）。"
  },
  {
    "id": "zj-ch4-s2",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "十二经脉流注次序中，手太阴肺经之后是",
    "options": [
      {
        "key": "A",
        "text": "足阳明胃经"
      },
      {
        "key": "B",
        "text": "手阳明大肠经"
      },
      {
        "key": "C",
        "text": "手少阴心经"
      },
      {
        "key": "D",
        "text": "足太阴脾经"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "流注次序：手太阴肺经在食指端交接手阳明大肠经。"
  },
  {
    "id": "zj-ch4-s3",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "被称为“阴脉之海”的经脉是",
    "options": [
      {
        "key": "A",
        "text": "督脉"
      },
      {
        "key": "B",
        "text": "任脉"
      },
      {
        "key": "C",
        "text": "冲脉"
      },
      {
        "key": "D",
        "text": "带脉"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "任脉总任一身阴经，被称为“阴脉之海”；督脉为“阳脉之海”。"
  },
  {
    "id": "zj-ch4-s4",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "被称为“血海”的经脉是",
    "options": [
      {
        "key": "A",
        "text": "督脉"
      },
      {
        "key": "B",
        "text": "任脉"
      },
      {
        "key": "C",
        "text": "冲脉"
      },
      {
        "key": "D",
        "text": "带脉"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "冲脉调节十二经气血，称为“十二经脉之海”，又称“血海”。"
  },
  {
    "id": "zj-ch4-s5",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "同名阳经交接的部位是",
    "options": [
      {
        "key": "A",
        "text": "四肢末端"
      },
      {
        "key": "B",
        "text": "头面部"
      },
      {
        "key": "C",
        "text": "胸中"
      },
      {
        "key": "D",
        "text": "腹部"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "同名手足阳经在头面部交接；相表里的阴阳经在四肢末端交接；阴经在胸中交接。"
  },
  {
    "id": "zj-ch4-s6",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "十二经脉气血流注的终末一经是",
    "options": [
      {
        "key": "A",
        "text": "足少阴肾经"
      },
      {
        "key": "B",
        "text": "足厥阴肝经"
      },
      {
        "key": "C",
        "text": "手厥阴心包经"
      },
      {
        "key": "D",
        "text": "足少阳胆经"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "十二经脉流注始于手太阴肺经，终于足厥阴肝经，复注入肺经如环无端。"
  },
  {
    "id": "zj-ch4-m1",
    "chapterId": "zj-ch4",
    "type": "multi_choice",
    "stem": "奇经八脉包括",
    "options": [
      {
        "key": "A",
        "text": "督脉"
      },
      {
        "key": "B",
        "text": "任脉"
      },
      {
        "key": "C",
        "text": "冲脉"
      },
      {
        "key": "D",
        "text": "带脉"
      },
      {
        "key": "E",
        "text": "阴维脉"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "奇经八脉包括督、任、冲、带、阴跷、阳跷、阴维、阳维八脉，五项均属奇经八脉。"
  },
  {
    "id": "zj-ch4-m2",
    "chapterId": "zj-ch4",
    "type": "multi_choice",
    "stem": "经络的生理功能包括",
    "options": [
      {
        "key": "A",
        "text": "沟通联系"
      },
      {
        "key": "B",
        "text": "运输气血"
      },
      {
        "key": "C",
        "text": "感应传导"
      },
      {
        "key": "D",
        "text": "调节机能"
      },
      {
        "key": "E",
        "text": "化生血液"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "经络四大功能为沟通联系、运输气血、感应传导、调节机能；化生血液主要由脾胃与心肺完成。"
  },
  {
    "id": "zj-ch4-m3",
    "chapterId": "zj-ch4",
    "type": "multi_choice",
    "stem": "下列十二经脉表里配对，正确的有",
    "options": [
      {
        "key": "A",
        "text": "手太阴与手阳明"
      },
      {
        "key": "B",
        "text": "手少阴与手太阳"
      },
      {
        "key": "C",
        "text": "足太阴与足阳明"
      },
      {
        "key": "D",
        "text": "足厥阴与足少阳"
      },
      {
        "key": "E",
        "text": "手厥阴与手太阳"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "手厥阴心包经与手少阳三焦经相表里，而非手太阳小肠经（手太阳配手少阴心经）。"
  },
  {
    "id": "zj-ch4-e1",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "循行于腹面的经脉，自内向外排列次序正确的是",
    "options": [
      {
        "key": "A",
        "text": "足少阴、足阳明、足太阴、足厥阴"
      },
      {
        "key": "B",
        "text": "足太阴、足阳明、足少阴、足厥阴"
      },
      {
        "key": "C",
        "text": "足阳明、足太阴、足少阴、足厥阴"
      },
      {
        "key": "D",
        "text": "足厥阴、足太阴、足阳明、足少阴"
      }
    ],
    "answer": "A",
    "analysis": "腹面经脉自正中线任脉向外依次为：足少阴肾经、足阳明胃经、足太阴脾经、足厥阴肝经。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch4-e2",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "十二经别循行特点可概括为",
    "options": [
      {
        "key": "A",
        "text": "升、降、出、入"
      },
      {
        "key": "B",
        "text": "离、合、出、入"
      },
      {
        "key": "C",
        "text": "表、里、上、下"
      },
      {
        "key": "D",
        "text": "起、结、聚、散"
      }
    ],
    "answer": "B",
    "analysis": "十二经别自正经别出深入躯体，循行特点为“离、合、出、入”，加强体内表里联系。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch4-e3",
    "chapterId": "zj-ch4",
    "type": "single_choice",
    "stem": "具有主司下肢运动与眼睑开合功能的奇经是",
    "options": [
      {
        "key": "A",
        "text": "带脉"
      },
      {
        "key": "B",
        "text": "维脉"
      },
      {
        "key": "C",
        "text": "跷脉"
      },
      {
        "key": "D",
        "text": "督脉"
      }
    ],
    "answer": "C",
    "analysis": "阴跷脉、阳跷脉的基本功能为主司下肢运动矫捷与司眼睑开合。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch5-s1",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "体质形成的基础是",
    "options": [
      {
        "key": "A",
        "text": "后天饮食"
      },
      {
        "key": "B",
        "text": "先天禀赋"
      },
      {
        "key": "C",
        "text": "地理环境"
      },
      {
        "key": "D",
        "text": "疾病损伤"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "先天禀赋（父母遗传、种族等）是体质形成的基础，后天因素使之发展与演变。"
  },
  {
    "id": "zj-ch5-s2",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "偏阳质者易感的病邪是",
    "options": [
      {
        "key": "A",
        "text": "风、暑、热、燥"
      },
      {
        "key": "B",
        "text": "寒、湿"
      },
      {
        "key": "C",
        "text": "燥、寒"
      },
      {
        "key": "D",
        "text": "暑、湿"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "偏阳质者代谢偏亢、内热偏盛，易感风、暑、热、燥等阳邪。"
  },
  {
    "id": "zj-ch5-s3",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "偏阴质者的用药宜忌是",
    "options": [
      {
        "key": "A",
        "text": "宜甘寒清润"
      },
      {
        "key": "B",
        "text": "宜温补，忌苦寒"
      },
      {
        "key": "C",
        "text": "宜苦寒清热"
      },
      {
        "key": "D",
        "text": "宜辛温发散"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "偏阴质者阳气偏弱、畏寒喜暖，用药宜温补扶阳，忌过用苦寒攻下伤阳。"
  },
  {
    "id": "zj-ch5-s4",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "偏阳质者患病后多",
    "options": [
      {
        "key": "A",
        "text": "从寒化"
      },
      {
        "key": "B",
        "text": "从热化"
      },
      {
        "key": "C",
        "text": "从燥化"
      },
      {
        "key": "D",
        "text": "从湿化"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "偏阳质者体偏阳盛，感邪后病性多易从热化（从阳化热）。"
  },
  {
    "id": "zj-ch5-s5",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "下列不属于体质特点的是",
    "options": [
      {
        "key": "A",
        "text": "个体差异性"
      },
      {
        "key": "B",
        "text": "形神一体性"
      },
      {
        "key": "C",
        "text": "相对稳定性"
      },
      {
        "key": "D",
        "text": "绝对不变性"
      }
    ],
    "answer": "D",
    "source": "按章测试原题",
    "analysis": "体质具有个体差异性、形神一体性、相对稳定性和动态可变性，并非绝对不变。"
  },
  {
    "id": "zj-ch5-s6",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "体质学说在治疗上主要体现为",
    "options": [
      {
        "key": "A",
        "text": "因人制宜"
      },
      {
        "key": "B",
        "text": "因时制宜"
      },
      {
        "key": "C",
        "text": "因地制宜"
      },
      {
        "key": "D",
        "text": "标本兼治"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "因体质个体差异而调整治法用药，集中体现“因人制宜”原则。"
  },
  {
    "id": "zj-ch5-m1",
    "chapterId": "zj-ch5",
    "type": "multi_choice",
    "stem": "影响体质的后天因素包括",
    "options": [
      {
        "key": "A",
        "text": "饮食营养"
      },
      {
        "key": "B",
        "text": "劳逸起居"
      },
      {
        "key": "C",
        "text": "情志活动"
      },
      {
        "key": "D",
        "text": "地理环境"
      },
      {
        "key": "E",
        "text": "疾病损伤"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "饮食营养、劳逸起居、情志活动、地理环境、疾病损伤均为影响体质的重要后天因素。"
  },
  {
    "id": "zj-ch5-m2",
    "chapterId": "zj-ch5",
    "type": "multi_choice",
    "stem": "偏阳质者的特点包括",
    "options": [
      {
        "key": "A",
        "text": "代谢偏亢"
      },
      {
        "key": "B",
        "text": "易兴奋"
      },
      {
        "key": "C",
        "text": "畏热喜冷"
      },
      {
        "key": "D",
        "text": "便干尿黄"
      },
      {
        "key": "E",
        "text": "舌淡脉迟"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "偏阳质见代谢偏亢、易兴奋、畏热喜冷、便干尿黄；舌淡脉迟属于偏阴质表现。"
  },
  {
    "id": "zj-ch5-m3",
    "chapterId": "zj-ch5",
    "type": "multi_choice",
    "stem": "体质学说的应用包括",
    "options": [
      {
        "key": "A",
        "text": "说明个体对病因的易感性"
      },
      {
        "key": "B",
        "text": "阐释发病原理"
      },
      {
        "key": "C",
        "text": "解释病理变化"
      },
      {
        "key": "D",
        "text": "指导辨证与治疗"
      },
      {
        "key": "E",
        "text": "指导养生"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "体质学说贯穿病因易感性、发病原理、病理从化、辨证治疗与养生指导全过程。"
  },
  {
    "id": "zj-ch5-e1",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "“肥人多痰湿，瘦人多火”主要反映了体质在何方面的作用",
    "options": [
      {
        "key": "A",
        "text": "决定地域分布"
      },
      {
        "key": "B",
        "text": "说明对病因与病证的易感倾向"
      },
      {
        "key": "C",
        "text": "决定四时变化"
      },
      {
        "key": "D",
        "text": "决定药物归经"
      }
    ],
    "answer": "B",
    "analysis": "不同体质对某些病邪与病理产物有不同易感倾向，如肥人阳虚多痰湿、瘦人阴虚多内火。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch5-e2",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "病邪侵入人体后随体质差异发生性质转化的现象称为",
    "options": [
      {
        "key": "A",
        "text": "传变"
      },
      {
        "key": "B",
        "text": "从化"
      },
      {
        "key": "C",
        "text": "转归"
      },
      {
        "key": "D",
        "text": "合病"
      }
    ],
    "answer": "B",
    "analysis": "“从化”指邪气随体质之阴阳偏盛偏衰而从热化或从寒化。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch5-e3",
    "chapterId": "zj-ch5",
    "type": "single_choice",
    "stem": "偏阳质者若感受外邪，其用药通常宜",
    "options": [
      {
        "key": "A",
        "text": "辛温燥烈"
      },
      {
        "key": "B",
        "text": "甘寒清润"
      },
      {
        "key": "C",
        "text": "大热温补"
      },
      {
        "key": "D",
        "text": "峻补脾肾"
      }
    ],
    "answer": "B",
    "analysis": "偏阳质内热易伤阴，感邪易从热化燥化，故用药宜甘寒清润、忌辛温燥热。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch6-s1",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "具有“善行而数变”特点的邪气是",
    "options": [
      {
        "key": "A",
        "text": "风邪"
      },
      {
        "key": "B",
        "text": "寒邪"
      },
      {
        "key": "C",
        "text": "湿邪"
      },
      {
        "key": "D",
        "text": "燥邪"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "风邪行无定处、变幻迅速，称为“善行而数变”。"
  },
  {
    "id": "zj-ch6-s2",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "具有“重浊黏滞”特点的邪气是",
    "options": [
      {
        "key": "A",
        "text": "风邪"
      },
      {
        "key": "B",
        "text": "寒邪"
      },
      {
        "key": "C",
        "text": "湿邪"
      },
      {
        "key": "D",
        "text": "火邪"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "湿邪头身困重、分泌物秽浊（重浊）且症状黏腻、病程缠绵（黏滞）。"
  },
  {
    "id": "zj-ch6-s3",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "最易伤肺的邪气是",
    "options": [
      {
        "key": "A",
        "text": "风邪"
      },
      {
        "key": "B",
        "text": "燥邪"
      },
      {
        "key": "C",
        "text": "湿邪"
      },
      {
        "key": "D",
        "text": "寒邪"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "肺为娇脏，喜润恶燥，口鼻相通，故燥邪最易伤肺。"
  },
  {
    "id": "zj-ch6-s4",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "暑邪的致病特点不包括",
    "options": [
      {
        "key": "A",
        "text": "其性炎热"
      },
      {
        "key": "B",
        "text": "升散耗气伤津"
      },
      {
        "key": "C",
        "text": "多挟湿"
      },
      {
        "key": "D",
        "text": "易致肿疡"
      }
    ],
    "answer": "D",
    "source": "按章测试原题",
    "analysis": "易致肿疡疮痈是火（热）邪的特点，而非暑邪特点（暑邪为炎热、升散耗气伤津、多挟湿）。"
  },
  {
    "id": "zj-ch6-s5",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "疠气最主要的致病特点是",
    "options": [
      {
        "key": "A",
        "text": "传染性强、易于流行"
      },
      {
        "key": "B",
        "text": "善行数变"
      },
      {
        "key": "C",
        "text": "重浊黏滞"
      },
      {
        "key": "D",
        "text": "易生风动血"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "疠气（疫疠）最突出特点是传染性强、易于流行，且发病急骤、一气一病。"
  },
  {
    "id": "zj-ch6-s6",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "瘀血所致疼痛的特点是",
    "options": [
      {
        "key": "A",
        "text": "胀痛、走窜"
      },
      {
        "key": "B",
        "text": "刺痛、固定拒按"
      },
      {
        "key": "C",
        "text": "隐痛、喜按"
      },
      {
        "key": "D",
        "text": "灼痛、遇冷加重"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "瘀血疼痛以刺痛、痛处固定不移、拒按、夜间痛甚为典型特征。"
  },
  {
    "id": "zj-ch6-m1",
    "chapterId": "zj-ch6",
    "type": "multi_choice",
    "stem": "六淫的共同致病特点包括",
    "options": [
      {
        "key": "A",
        "text": "外感性"
      },
      {
        "key": "B",
        "text": "季节性"
      },
      {
        "key": "C",
        "text": "地域性"
      },
      {
        "key": "D",
        "text": "相兼性"
      },
      {
        "key": "E",
        "text": "转化性"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "六淫共同致病特点包括外感性、季节性、地域性、相兼性及一定条件下的转化性。"
  },
  {
    "id": "zj-ch6-m2",
    "chapterId": "zj-ch6",
    "type": "multi_choice",
    "stem": "七情内伤的致病特点包括",
    "options": [
      {
        "key": "A",
        "text": "直接伤及内脏"
      },
      {
        "key": "B",
        "text": "影响脏腑气机"
      },
      {
        "key": "C",
        "text": "影响病情转归"
      },
      {
        "key": "D",
        "text": "多从口鼻而入"
      },
      {
        "key": "E",
        "text": "与体质无关"
      }
    ],
    "answer": "ABC",
    "source": "按章测试原题",
    "analysis": "七情内伤直接伤及内脏、影响气机、影响病情转归；不从口鼻而入，且与体质密切相关。"
  },
  {
    "id": "zj-ch6-m3",
    "chapterId": "zj-ch6",
    "type": "multi_choice",
    "stem": "痰饮的致病特点包括",
    "options": [
      {
        "key": "A",
        "text": "阻滞气血运行"
      },
      {
        "key": "B",
        "text": "影响水液代谢"
      },
      {
        "key": "C",
        "text": "易蒙蔽心神"
      },
      {
        "key": "D",
        "text": "致病广泛、变化多端"
      },
      {
        "key": "E",
        "text": "病位固定不移"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "痰饮随气流行、无处不至、变化多端，并非病位固定不移（病位固定是瘀血特点）。"
  },
  {
    "id": "zj-ch6-e1",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "七情内伤中，导致“气消”的情志是",
    "options": [
      {
        "key": "A",
        "text": "怒"
      },
      {
        "key": "B",
        "text": "喜"
      },
      {
        "key": "C",
        "text": "悲"
      },
      {
        "key": "D",
        "text": "思"
      }
    ],
    "answer": "C",
    "analysis": "七情气机变化：怒则气上、喜则气缓、悲则气消、恐则气下、惊则气乱、思则气结。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch6-e2",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "七情内伤最易损伤哪三脏",
    "options": [
      {
        "key": "A",
        "text": "心、肺、肾"
      },
      {
        "key": "B",
        "text": "心、肝、脾"
      },
      {
        "key": "C",
        "text": "肝、脾、肾"
      },
      {
        "key": "D",
        "text": "肺、脾、肾"
      }
    ],
    "answer": "B",
    "analysis": "心主神志、肝主疏泄调情志、脾主思虑运化，故数情交织多伤心、肝、脾三脏。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch6-e3",
    "chapterId": "zj-ch6",
    "type": "single_choice",
    "stem": "寒邪致病导致筋脉挛急、关节屈伸不利，体现的致病特点是",
    "options": [
      {
        "key": "A",
        "text": "寒为阴邪易伤阳气"
      },
      {
        "key": "B",
        "text": "寒性凝滞"
      },
      {
        "key": "C",
        "text": "寒性收引"
      },
      {
        "key": "D",
        "text": "寒性趋下"
      }
    ],
    "answer": "C",
    "analysis": "寒性收引指寒邪侵袭使气机收敛、腠理闭塞、经络筋脉收缩挛急。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch7-s1",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "疾病发生的内在根据是",
    "options": [
      {
        "key": "A",
        "text": "邪气亢盛"
      },
      {
        "key": "B",
        "text": "正气不足"
      },
      {
        "key": "C",
        "text": "情志刺激"
      },
      {
        "key": "D",
        "text": "气候异常"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "“邪之所凑，其气必虚”，正气不足是疾病发生的内在根据。"
  },
  {
    "id": "zj-ch7-s2",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "“冬伤于寒，春必病温”属于",
    "options": [
      {
        "key": "A",
        "text": "感邪即发"
      },
      {
        "key": "B",
        "text": "徐发"
      },
      {
        "key": "C",
        "text": "伏而后发"
      },
      {
        "key": "D",
        "text": "继发"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "冬季感寒伏藏于内，至春阳气升发而病温，属“伏而后发”。"
  },
  {
    "id": "zj-ch7-s3",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "两经或三经同时受邪而发病，称为",
    "options": [
      {
        "key": "A",
        "text": "并病"
      },
      {
        "key": "B",
        "text": "合病"
      },
      {
        "key": "C",
        "text": "继发"
      },
      {
        "key": "D",
        "text": "复发"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "两经或三经同时受邪发病称为“合病”；一经未愈又传他经为“并病”。"
  },
  {
    "id": "zj-ch7-s4",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "一经病证未愈，又传入他经，称为",
    "options": [
      {
        "key": "A",
        "text": "合病"
      },
      {
        "key": "B",
        "text": "并病"
      },
      {
        "key": "C",
        "text": "继发"
      },
      {
        "key": "D",
        "text": "复发"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "一经病证尚未痊愈，又传入另一经出现两经证候，称为“并病”。"
  },
  {
    "id": "zj-ch7-s5",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "发病的基本原理是",
    "options": [
      {
        "key": "A",
        "text": "邪气亢盛"
      },
      {
        "key": "B",
        "text": "正气不足"
      },
      {
        "key": "C",
        "text": "邪正相搏"
      },
      {
        "key": "D",
        "text": "阴阳失调"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "发病的基本原理是邪正相搏：正胜邪却则不病，邪胜正却则发病。"
  },
  {
    "id": "zj-ch7-s6",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "下列不属于疾病复发诱因的是",
    "options": [
      {
        "key": "A",
        "text": "食复"
      },
      {
        "key": "B",
        "text": "劳复"
      },
      {
        "key": "C",
        "text": "药复"
      },
      {
        "key": "D",
        "text": "情志舒畅"
      }
    ],
    "answer": "D",
    "source": "按章测试原题",
    "analysis": "食复、劳复、药复、情志异常刺激与重感新邪均可致复发；情志舒畅利于康复。"
  },
  {
    "id": "zj-ch7-m1",
    "chapterId": "zj-ch7",
    "type": "multi_choice",
    "stem": "影响发病的因素包括",
    "options": [
      {
        "key": "A",
        "text": "环境因素"
      },
      {
        "key": "B",
        "text": "体质因素"
      },
      {
        "key": "C",
        "text": "精神状态"
      },
      {
        "key": "D",
        "text": "营养与锻炼"
      },
      {
        "key": "E",
        "text": "遗传因素"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "环境、体质、精神状态、营养锻炼、遗传等因素均直接或间接影响正气与发病。"
  },
  {
    "id": "zj-ch7-m2",
    "chapterId": "zj-ch7",
    "type": "multi_choice",
    "stem": "发病的类型包括",
    "options": [
      {
        "key": "A",
        "text": "感邪即发"
      },
      {
        "key": "B",
        "text": "徐发"
      },
      {
        "key": "C",
        "text": "伏而后发"
      },
      {
        "key": "D",
        "text": "继发"
      },
      {
        "key": "E",
        "text": "合病与并病"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "发病常见类型包括感邪即发、徐发、伏而后发、继发、合病与并病。"
  },
  {
    "id": "zj-ch7-m3",
    "chapterId": "zj-ch7",
    "type": "multi_choice",
    "stem": "疾病复发的常见诱因有",
    "options": [
      {
        "key": "A",
        "text": "食复"
      },
      {
        "key": "B",
        "text": "劳复"
      },
      {
        "key": "C",
        "text": "药复"
      },
      {
        "key": "D",
        "text": "情志复"
      },
      {
        "key": "E",
        "text": "重感复"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "疾病复发五大常见诱因：食复、劳复、药复、情志复、重感复。"
  },
  {
    "id": "zj-ch7-e1",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "“正气存内，邪不可干”强调在发病中起主导作用的是",
    "options": [
      {
        "key": "A",
        "text": "邪气毒力"
      },
      {
        "key": "B",
        "text": "人体正气"
      },
      {
        "key": "C",
        "text": "气候变化"
      },
      {
        "key": "D",
        "text": "地理环境"
      }
    ],
    "answer": "B",
    "analysis": "正气充盛则邪气不能干犯，强调正气在抗邪防病中的主导作用。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch7-e2",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "感受湿邪或思虑过度常导致的发病类型是",
    "options": [
      {
        "key": "A",
        "text": "感邪即发"
      },
      {
        "key": "B",
        "text": "徐发"
      },
      {
        "key": "C",
        "text": "伏而后发"
      },
      {
        "key": "D",
        "text": "合病"
      }
    ],
    "answer": "B",
    "analysis": "湿邪黏滞、思虑内伤等多缓慢起病，属于“徐发”（缓发）。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch7-e3",
    "chapterId": "zj-ch7",
    "type": "single_choice",
    "stem": "在原有疾病基础上继发新的病证（如肝胆病继发臌胀），称为",
    "options": [
      {
        "key": "A",
        "text": "合病"
      },
      {
        "key": "B",
        "text": "并病"
      },
      {
        "key": "C",
        "text": "继发"
      },
      {
        "key": "D",
        "text": "复发"
      }
    ],
    "answer": "C",
    "analysis": "继发指在原发疾病的基础上继而发生新的疾病。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch8-s1",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "“大实有羸状”属于",
    "options": [
      {
        "key": "A",
        "text": "真实假虚"
      },
      {
        "key": "B",
        "text": "真虚假实"
      },
      {
        "key": "C",
        "text": "虚实夹杂"
      },
      {
        "key": "D",
        "text": "由实转虚"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "“大实有羸状”指本质为实邪内结而外现虚羸假象，即真实假虚。"
  },
  {
    "id": "zj-ch8-s2",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "阴盛格阳的病理本质是",
    "options": [
      {
        "key": "A",
        "text": "真寒假热"
      },
      {
        "key": "B",
        "text": "真热假寒"
      },
      {
        "key": "C",
        "text": "阴虚阳亢"
      },
      {
        "key": "D",
        "text": "阳虚阴盛"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "阴盛格阳指阴寒盛极于内逼阳浮越于外，病理本质为真寒假热。"
  },
  {
    "id": "zj-ch8-s3",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "亡阳的典型表现是",
    "options": [
      {
        "key": "A",
        "text": "汗热而黏、脉疾躁"
      },
      {
        "key": "B",
        "text": "大汗淋漓、汗凉、脉微欲绝"
      },
      {
        "key": "C",
        "text": "潮热盗汗"
      },
      {
        "key": "D",
        "text": "面赤脉洪"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "亡阳见大汗淋漓、汗凉、四肢厥冷、脉微欲绝；汗热而黏、脉疾躁为亡阴。"
  },
  {
    "id": "zj-ch8-s4",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "咳喘、呕吐、嗳气属于",
    "options": [
      {
        "key": "A",
        "text": "气滞"
      },
      {
        "key": "B",
        "text": "气逆"
      },
      {
        "key": "C",
        "text": "气陷"
      },
      {
        "key": "D",
        "text": "气闭"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "肺气上逆见咳喘，胃气上逆见呕吐嗳气，均属于“气逆”。"
  },
  {
    "id": "zj-ch8-s5",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "内脏下垂、久泄脱肛属于",
    "options": [
      {
        "key": "A",
        "text": "气滞"
      },
      {
        "key": "B",
        "text": "气逆"
      },
      {
        "key": "C",
        "text": "气陷"
      },
      {
        "key": "D",
        "text": "气脱"
      }
    ],
    "answer": "C",
    "source": "按章测试原题",
    "analysis": "中气虚弱升举无力致内脏下垂、久泄脱肛，属于“气陷”。"
  },
  {
    "id": "zj-ch8-s6",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "热极生风属于",
    "options": [
      {
        "key": "A",
        "text": "外感风邪"
      },
      {
        "key": "B",
        "text": "内生五邪"
      },
      {
        "key": "C",
        "text": "肝阳化风"
      },
      {
        "key": "D",
        "text": "血虚生风"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "热极生风属于“内生五邪”中之风气内动，并非外感风邪。"
  },
  {
    "id": "zj-ch8-m1",
    "chapterId": "zj-ch8",
    "type": "multi_choice",
    "stem": "阴阳失调的基本形式包括",
    "options": [
      {
        "key": "A",
        "text": "阴阳偏胜"
      },
      {
        "key": "B",
        "text": "阴阳偏衰"
      },
      {
        "key": "C",
        "text": "阴阳互损"
      },
      {
        "key": "D",
        "text": "阴阳格拒"
      },
      {
        "key": "E",
        "text": "阴阳亡失"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "阴阳失调五大基本形式：阴阳偏胜、阴阳偏衰、阴阳互损、阴阳格拒、阴阳亡失。"
  },
  {
    "id": "zj-ch8-m2",
    "chapterId": "zj-ch8",
    "type": "multi_choice",
    "stem": "气机失调包括",
    "options": [
      {
        "key": "A",
        "text": "气滞"
      },
      {
        "key": "B",
        "text": "气逆"
      },
      {
        "key": "C",
        "text": "气陷"
      },
      {
        "key": "D",
        "text": "气闭"
      },
      {
        "key": "E",
        "text": "气脱"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "气机失调五种基本形态：气滞、气逆、气陷、气闭、气脱。"
  },
  {
    "id": "zj-ch8-m3",
    "chapterId": "zj-ch8",
    "type": "multi_choice",
    "stem": "内生五邪包括",
    "options": [
      {
        "key": "A",
        "text": "风气内动"
      },
      {
        "key": "B",
        "text": "寒从中生"
      },
      {
        "key": "C",
        "text": "湿浊内生"
      },
      {
        "key": "D",
        "text": "津伤化燥"
      },
      {
        "key": "E",
        "text": "火热内生"
      }
    ],
    "answer": "ABCDE",
    "source": "按章测试原题",
    "analysis": "内生五邪指风气内动、寒从中生、湿浊内生、津伤化燥、火热内生。"
  },
  {
    "id": "zj-ch8-e1",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "脾气虚弱运化无力而见腹胀满（时有减轻）、腹痛喜按，其病机属于",
    "options": [
      {
        "key": "A",
        "text": "真实假虚"
      },
      {
        "key": "B",
        "text": "真虚假实"
      },
      {
        "key": "C",
        "text": "实中夹虚"
      },
      {
        "key": "D",
        "text": "阳盛格阴"
      }
    ],
    "answer": "B",
    "analysis": "本质为脾气虚弱，却出现腹胀满之假实征象，称“至虚有盛候”（真虚假实）。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch8-e2",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "外感热病里热炽盛，反见四肢厥冷、脉象沉伏，属于",
    "options": [
      {
        "key": "A",
        "text": "阴盛格阳"
      },
      {
        "key": "B",
        "text": "阳盛格阴"
      },
      {
        "key": "C",
        "text": "阳偏衰"
      },
      {
        "key": "D",
        "text": "亡阳"
      }
    ],
    "answer": "B",
    "analysis": "阳热深伏于里、阳气被郁不能外达四肢而现假寒之象，属阳盛格阴（真热假寒）。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch8-e3",
    "chapterId": "zj-ch8",
    "type": "single_choice",
    "stem": "邪正势均力敌、相持不下，使疾病趋向迁延慢性化的病机称为",
    "options": [
      {
        "key": "A",
        "text": "正盛邪退"
      },
      {
        "key": "B",
        "text": "邪盛正衰"
      },
      {
        "key": "C",
        "text": "邪正相持"
      },
      {
        "key": "D",
        "text": "正虚邪恋"
      }
    ],
    "answer": "C",
    "analysis": "正气不甚虚、邪气不过强、双方僵持不下称“邪正相持”；正气大虚余邪未尽称“正虚邪恋”。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch9-s1",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“寒者热之”属于",
    "options": [
      {
        "key": "A",
        "text": "正治"
      },
      {
        "key": "B",
        "text": "反治"
      },
      {
        "key": "C",
        "text": "标本兼治"
      },
      {
        "key": "D",
        "text": "因人制宜"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "“寒者热之”逆寒证之性用热药，属于正治（逆治）。"
  },
  {
    "id": "zj-ch9-s2",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“热因热用”适用于",
    "options": [
      {
        "key": "A",
        "text": "阴盛格阳"
      },
      {
        "key": "B",
        "text": "阳盛格阴"
      },
      {
        "key": "C",
        "text": "阴虚发热"
      },
      {
        "key": "D",
        "text": "实热证"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "“热因热用”以热药治假热之象，适用于阴盛格阳（真寒假热证）。"
  },
  {
    "id": "zj-ch9-s3",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“通因通用”适用于",
    "options": [
      {
        "key": "A",
        "text": "脾虚泄泻"
      },
      {
        "key": "B",
        "text": "食积腹泻"
      },
      {
        "key": "C",
        "text": "肾虚遗尿"
      },
      {
        "key": "D",
        "text": "气虚自汗"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "“通因通用”以通利法治实邪所致通泄证，如食积腹泻用消导泻下。"
  },
  {
    "id": "zj-ch9-s4",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“用寒远寒”体现的治则是",
    "options": [
      {
        "key": "A",
        "text": "因时制宜"
      },
      {
        "key": "B",
        "text": "因地制宜"
      },
      {
        "key": "C",
        "text": "因人制宜"
      },
      {
        "key": "D",
        "text": "标本兼治"
      }
    ],
    "answer": "A",
    "source": "按章测试原题",
    "analysis": "“用寒远寒，用凉远凉”指寒冷季节慎用寒凉药，体现因时制宜。"
  },
  {
    "id": "zj-ch9-s5",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“见肝之病，知肝传脾，当先实脾”体现",
    "options": [
      {
        "key": "A",
        "text": "未病先防"
      },
      {
        "key": "B",
        "text": "既病防变"
      },
      {
        "key": "C",
        "text": "瘥后防复"
      },
      {
        "key": "D",
        "text": "标本兼治"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "已知肝病易传脾而预先实脾，属既病防变之“先安未受邪之地”。"
  },
  {
    "id": "zj-ch9-s6",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“塞因塞用”适用于",
    "options": [
      {
        "key": "A",
        "text": "真实假虚"
      },
      {
        "key": "B",
        "text": "真虚假实"
      },
      {
        "key": "C",
        "text": "虚实夹杂"
      },
      {
        "key": "D",
        "text": "表里同病"
      }
    ],
    "answer": "B",
    "source": "按章测试原题",
    "analysis": "“塞因塞用”以补益法治因虚所致闭塞假象，适用于真虚假实证。"
  },
  {
    "id": "zj-ch9-m1",
    "chapterId": "zj-ch9",
    "type": "multi_choice",
    "stem": "属于“正治”的有",
    "options": [
      {
        "key": "A",
        "text": "寒者热之"
      },
      {
        "key": "B",
        "text": "热者寒之"
      },
      {
        "key": "C",
        "text": "虚则补之"
      },
      {
        "key": "D",
        "text": "实则泻之"
      },
      {
        "key": "E",
        "text": "热因热用"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "正治包括寒者热之、热者寒之、虚则补之、实则泻之；热因热用属于反治。"
  },
  {
    "id": "zj-ch9-m2",
    "chapterId": "zj-ch9",
    "type": "multi_choice",
    "stem": "属于“反治”的有",
    "options": [
      {
        "key": "A",
        "text": "热因热用"
      },
      {
        "key": "B",
        "text": "寒因寒用"
      },
      {
        "key": "C",
        "text": "塞因塞用"
      },
      {
        "key": "D",
        "text": "通因通用"
      },
      {
        "key": "E",
        "text": "寒者热之"
      }
    ],
    "answer": "ABCD",
    "source": "按章测试原题",
    "analysis": "反治包括热因热用、寒因寒用、塞因塞用、通因通用；寒者热之属于正治。"
  },
  {
    "id": "zj-ch9-m3",
    "chapterId": "zj-ch9",
    "type": "multi_choice",
    "stem": "三因制宜包括",
    "options": [
      {
        "key": "A",
        "text": "因时制宜"
      },
      {
        "key": "B",
        "text": "因地制宜"
      },
      {
        "key": "C",
        "text": "因人制宜"
      },
      {
        "key": "D",
        "text": "因病制宜"
      },
      {
        "key": "E",
        "text": "因证制宜"
      }
    ],
    "answer": "ABC",
    "source": "按章测试原题",
    "analysis": "三因制宜指因时制宜、因地制宜、因人制宜。"
  },
  {
    "id": "zj-ch9-e1",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "补阴时适当配用补阳药，使阴得阳升而泉源不竭，称为",
    "options": [
      {
        "key": "A",
        "text": "阴中求阳"
      },
      {
        "key": "B",
        "text": "阳中求阴"
      },
      {
        "key": "C",
        "text": "阳病治阴"
      },
      {
        "key": "D",
        "text": "阴病治阳"
      }
    ],
    "answer": "B",
    "analysis": "张景岳提出：善补阳者必于阴中求阳（补阳配阴）；善补阴者必于阳中求阴（补阴配阳）。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch9-e2",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "肝病臌胀腹水严重影响呼吸时，当先利水消胀，其治则体现",
    "options": [
      {
        "key": "A",
        "text": "缓则治其本"
      },
      {
        "key": "B",
        "text": "急则治其标"
      },
      {
        "key": "C",
        "text": "反治法"
      },
      {
        "key": "D",
        "text": "因地制宜"
      }
    ],
    "answer": "B",
    "analysis": "肝血瘀阻为本、腹水为标，腹水急重危及呼吸时当先利水以治标，待缓再治其本。",
    "source": "校内资料改编"
  },
  {
    "id": "zj-ch9-e3",
    "chapterId": "zj-ch9",
    "type": "single_choice",
    "stem": "“西北之气，散而寒之；东南之气，收而温之”体现的治则是",
    "options": [
      {
        "key": "A",
        "text": "因时制宜"
      },
      {
        "key": "B",
        "text": "因地制宜"
      },
      {
        "key": "C",
        "text": "因人制宜"
      },
      {
        "key": "D",
        "text": "标本兼治"
      }
    ],
    "answer": "B",
    "analysis": "根据不同地域气候地理特点确定治法用药，称为因地制宜。",
    "source": "校内资料改编"
  }
];

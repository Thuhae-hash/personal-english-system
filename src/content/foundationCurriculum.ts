import type { FoundationLesson, LearningStage, VocabItem } from '../types';

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 1,
    title: 'Stage 1 – English Fundamentals',
    cefrRange: 'A1',
    targetBandRange: 'Nền tảng (0 – 4.0)',
    description:
      'Xây dựng cấu trúc câu đơn chuẩn xác, từ loại, các thì cốt lõi, mạo từ, từ vựng hàng ngày và phát âm âm cuối.',
    topics: [
      'Sentence Structure',
      'Parts of Speech',
      'Core Tenses',
      'Articles & Pronouns',
      'Basic Vocabulary',
      'IPA & Final Sounds',
    ],
  },
  {
    id: 2,
    title: 'Stage 2 – Elementary to Pre-Intermediate',
    cefrRange: 'A2 – B1-',
    targetBandRange: '4.5 – 5.0',
    description:
      'Mở rộng câu phức với mệnh đề quan hệ, câu bị động, động từ khiếm khuyết, so sánh và kỹ năng phát triển đoạn văn.',
    topics: [
      'Complex Sentences',
      'Modal Verbs',
      'Passive Voice',
      'Relative Clauses',
      'Comparisons',
      'Paragraph Development',
    ],
  },
  {
    id: 3,
    title: 'Stage 3 – IELTS Foundation',
    cefrRange: 'B1',
    targetBandRange: '5.5',
    description:
      'Làm quen cấu trúc đề thi IELTS, các dạng câu hỏi Reading/Listening, nền tảng Writing Task 1–2 và Speaking Part 1–3.',
    topics: [
      'IELTS Question Types',
      'Skimming & Scanning',
      'Task 1 & 2 Foundations',
      'Speaking Part 1–3',
      'Listening Sections 1–4',
    ],
  },
  {
    id: 4,
    title: 'Stage 4 – IELTS Intermediate',
    cefrRange: 'B1+ – B2-',
    targetBandRange: '6.0 – 6.5',
    description:
      'Làm chủ kỹ thuật Paraphrasing, Collocations theo chủ đề, ngữ pháp câu phức nhượng bộ và phân tích lỗi sai có hệ thống.',
    topics: [
      'Paraphrasing',
      'Collocations',
      'Developing Ideas',
      'Complex Grammar',
      'Timed Practice',
      'Error Analysis',
    ],
  },
  {
    id: 5,
    title: 'Stage 5 – IELTS Upper-Intermediate',
    cefrRange: 'B2',
    targetBandRange: '6.5 – 7.0',
    description:
      'Tăng độ chính xác ngữ pháp, tốc độ xử lý đề áp lực thời gian và lập luận học thuật chặt chẽ.',
    topics: [
      'Accuracy & Speed',
      'Academic Arguments',
      'Natural Expression',
      'Full Practice Tests',
    ],
  },
  {
    id: 6,
    title: 'Stage 6 – IELTS Advanced',
    cefrRange: 'C1',
    targetBandRange: '7.0+',
    description:
      'Ngôn ngữ học thuật bậc cao, tư duy phản biện, liên kết mạch lạc tự nhiên, cấu trúc câu linh hoạt và phân tích Mock Test.',
    topics: [
      'Academic Language',
      'Critical Thinking',
      'Advanced Cohesion',
      'Flexible Structures',
      'Natural Speaking',
    ],
  },
];

export const CURRICULUM_CATALOGUE = {
  grammarModules: [
    'Module 1: Basic Sentence Structure (S-V-O-C)',
    'Module 2: Parts of Speech (Từ loại)',
    'Module 3: Nouns & Determiners (Danh từ & Mạo từ)',
    'Module 4: Pronouns (Đại từ)',
    'Module 5: Verbs & Tenses (Động từ & Các thì)',
    'Module 6: Questions & Negatives',
    'Module 7: Adjectives & Adverbs',
    'Module 8: Prepositions (Giới từ)',
    'Module 9: Modal Verbs (Động từ khiếm khuyết)',
    'Module 10: Sentence Structures (Mệnh đề quan hệ, câu phức)',
    'Module 11: Advanced Grammar (Bị động, Điều kiện, Đảo ngữ)',
    'Module 12: Grammar for IELTS (Task 1, Task 2 & Speaking)',
  ],
  vocabTopics: [
    'Education',
    'Environment',
    'Technology',
    'Health',
    'Work & Employment',
    'Society',
    'Crime & Law',
    'Government',
    'Transport',
    'Urbanisation',
    'Globalisation',
    'Media',
    'Culture',
    'Tourism',
    'Food & Agriculture',
    'Science',
    'History',
    'Art',
    'Family',
    'Economy',
  ],
  pronunciationTopics: [
    'Phonemic Symbols (IPA)',
    'Vowel Sounds',
    'Consonant Sounds',
    'Final Sounds (-s, -ed, /t/, /d/)',
    'Word Stress',
    'Sentence Stress',
    'Connected Speech & Linking',
    'Weak Forms',
    'Intonation & Rhythm',
  ],
};

export const FOUNDATION_LESSONS: FoundationLesson[] = [
  {
    id: 'f-gram-1',
    stageId: 1,
    moduleCode: 'Module 1',
    moduleTitle: 'Basic Sentence Structure',
    category: 'grammar',
    level: 'A1',
    title:
      'Cấu trúc câu đơn chuẩn (S – V – O – A) & Lỗi thiếu động từ của người Việt',
    estimatedMinutes: 25,
    overview:
      'Bài học giúp bạn nắm chắc khung xương của một câu tiếng Anh đúng chuẩn, tránh lỗi dịch từng chữ từ tiếng Việt sang tiếng Anh (như quên động từ "to be" trước tính từ).',
    objectives: [
      'Phân biệt được 4 thành phần chính trong câu: Chủ ngữ (S), Động từ (V), Tân ngữ (O) và Trạng ngữ (A).',
      'Biết khi nào phải dùng động từ "to be" (am/is/are) và khi nào dùng động từ thường.',
      'Viết được câu đơn hoàn chỉnh đúng trật tự từ để giới thiệu bản thân trong Speaking Part 1.',
    ],
    prerequisites: [
      'Biết các đại từ nhân xưng cơ bản: I, you, we, they, he, she, it.',
      'Nhận biết được một số danh từ và tính từ quen thuộc.',
    ],
    theoryExplanation: [
      'Trong tiếng Việt, ta có thể nói "Tôi rất mệt" mà không cần từ "là". Nhưng trong tiếng Anh, MỌI câu hoàn chỉnh bắt buộc phải có ít nhất một Chủ ngữ (S) và một Động từ (V) chia theo thì.',
      'Nếu phần ý nghĩa chính là một TÍNH TỪ (tired, happy, important) hoặc DANH TỪ (a student), tiếng Anh bắt buộc phải mượn động từ "to be" (am / is / are) làm cầu nối.',
      'Nếu hành động là một ĐỘNG TỪ THƯỜNG (study, work, live, like), tuyệt đối KHÔNG thêm "am/is/are" đứng trước động từ nguyên mẫu đó ở thì hiện tại đơn.',
    ],
    formulas: [
      'Mẫu 1 (Với To Be): Subject + am / is / are + Adjective / Noun',
      'Mẫu 2 (Với Động từ thường): Subject + Verb + (Object) + (Place) + (Time)',
    ],
    whenAndHow: [
      'Dùng Mẫu 1 khi miêu tả trạng thái, tính chất, nghề nghiệp hoặc vị trí.',
      'Dùng Mẫu 2 khi nói về hành động hàng ngày. Lưu ý trật tự trạng ngữ cuối câu: Nơi chốn (Place) đứng TRƯỚC Thời gian (Time).',
    ],
    examples: [
      {
        en: 'Public transport is very convenient in my hometown.',
        vi: 'Phương tiện công cộng rất tiện lợi ở quê tôi.',
        structureNote:
          'S (Public transport) + V (is) + Adj (very convenient) + Place (in my hometown).',
      },
      {
        en: 'I practice listening at home every evening.',
        vi: 'Tôi luyện nghe ở nhà mỗi buổi tối.',
        structureNote:
          'S (I) + V (practice) + O (listening) + Place (at home) + Time (every evening).',
      },
    ],
    ieltsApplications: [
      'Speaking Part 1: Trả lời trôi chảy các câu hỏi về quê quán, công việc, sở thích mà không bị khựng vì sai trật tự câu.',
      'Writing Task 2: Tránh lỗi mất điểm nặng ở tiêu chí Grammatical Range and Accuracy (lỗi thiếu động từ chính trong câu).',
    ],
    commonMistakes: [
      {
        wrong: 'My hometown very crowded.',
        right: 'My hometown is very crowded.',
        explanationVi:
          '"Crowded" là tính từ (đông đúc), không phải động từ. Phải có "is" sau chủ ngữ số ít "My hometown".',
      },
      {
        wrong: 'I am live in Hanoi.',
        right: 'I live in Hanoi.',
        explanationVi:
          '"Live" (sống) đã là động từ thường, không được đặt "am" ngay trước động từ thường dạng nguyên mẫu.',
      },
    ],
    comparisons: [
      {
        title: 'Tiếng Việt vs Tiếng Anh khi dùng tính từ',
        detailVi:
          'Tiếng Việt: "Nó đắt." (Không cần "là") → Tiếng Anh: "It is expensive." (Bắt buộc có "is").',
      },
    ],
    guidedPractice: [
      {
        id: 'fg1-gp1',
        prompt: 'Chọn câu viết đúng ngữ pháp tiếng Anh:',
        options: [
          'English very important for my job.',
          'English is very important for my job.',
          'English are very important for my job.',
        ],
        correctIndex: 1,
        explanationVi:
          '"Important" là tính từ nên cần động từ to be. "English" là danh từ không đếm được (số ít) nên dùng "is".',
        linkedGrammarRule: 'S + be + Adjective',
      },
      {
        id: 'fg1-gp2',
        prompt: 'Sắp xếp thành câu đúng trật tự (Nơi chốn trước Thời gian):',
        options: [
          'I study English every day at school.',
          'I study English at school every day.',
          'I am study English at school every day.',
        ],
        correctIndex: 1,
        explanationVi:
          'Động từ thường "study" không đi kèm "am". Trạng ngữ nơi chốn "at school" đứng trước thời gian "every day".',
      },
    ],
    independentPractice: [
      {
        id: 'fg1-ip1',
        prompt: 'Câu nào dưới đây KHÔNG mắc lỗi động từ?',
        options: [
          'Many young people are prefer working in big cities.',
          'Living in a big city expensive.',
          'Working from home saves a lot of commuting time.',
        ],
        correctIndex: 2,
        explanationVi:
          'Câu 1 thừa "are" trước động từ "prefer". Câu 2 thiếu "is" trước tính từ "expensive". Câu 3 đúng hoàn chỉnh: S (Working from home) + V (saves) + O.',
      },
      {
        id: 'fg1-ip2',
        prompt:
          'Điền từ thích hợp: "Learning a new language _____ patience and daily practice."',
        options: ['is require', 'requires', 'require'],
        correctIndex: 1,
        explanationVi:
          'Chủ ngữ là cụm danh động từ "Learning a new language" luôn chia như ngôi thứ 3 số ít → thêm "s" vào động từ "requires", không dùng "is".',
      },
    ],
    answerSummaryNote:
      'Bạn cần đạt ít nhất 80% ở phần Independent Practice để bài học được đánh dấu Mastered.',
    summary: [
      'Mỗi câu tiếng Anh hoàn chỉnh luôn cần S + V.',
      'Trước tính từ/danh từ phải dùng to be (am/is/are); trước động từ thường ở hiện tại đơn không thêm to be.',
      'Trật tự cuối câu chuẩn: Tân ngữ → Nơi chốn → Thời gian.',
    ],
    reviewQuestions: [
      'Hãy tự viết 2 câu giới thiệu nơi bạn sống (1 câu dùng tính từ với "is/are", 1 câu dùng động từ thường).',
    ],
    keyGrammarNote: {
      topic: 'Basic Sentence Order (S-V-O-Place-Time) & To Be vs Action Verb',
      formula: 'S + am/is/are + Adj/Noun  |  S + V(s/es) + O + Place + Time',
      usage:
        'Dùng để đặt câu đơn chính xác trong giao tiếp hàng ngày, Speaking Part 1 và tránh lỗi mất động từ trong Writing.',
      example:
        'Public transport is convenient. / I study English at home every evening.',
      commonMistake:
        'Quên "is/are" trước tính từ (My city very noisy) hoặc thừa "am/is" trước động từ thường (I am live...).',
      ieltsApplication:
        'Bảo vệ điểm Grammatical Accuracy nền tảng ở band 4.5–5.5+.',
    },
  },
  {
    id: 'f-gram-2',
    stageId: 1,
    moduleCode: 'Module 5',
    moduleTitle: 'Verbs and Tenses',
    category: 'grammar',
    level: 'A2',
    title:
      'Thì Hiện tại đơn vs Quá khứ đơn (Nền tảng kể chuyện & Writing Task 1)',
    estimatedMinutes: 30,
    overview:
      'Hai thì xuất hiện với tần suất cao nhất trong cả tiếng Anh giao tiếp và IELTS (chiếm hơn 60% câu văn trong Speaking Part 1–2 và Writing Task 1).',
    objectives: [
      'Phân biệt rõ dấu hiệu thời gian giữa Hiện tại đơn (thói quen, sự thật) và Quá khứ đơn (đã kết thúc trong quá khứ).',
      'Chia đúng trợ động từ do/does và did trong câu phủ định, câu hỏi.',
      'Áp dụng chia đúng thì khi đọc mốc năm trên biểu đồ IELTS Writing Task 1.',
    ],
    prerequisites: ['Hiểu cấu trúc câu đơn S + V + O (Module 1).'],
    theoryExplanation: [
      'Thì Hiện tại đơn (Present Simple) diễn tả sự việc lặp lại như thói quen, sở thích hiện tại, hoặc sự thật hiển nhiên (ví dụ: biểu đồ không ghi năm cụ thể, hoặc nêu thực trạng xã hội hiện nay).',
      'Thì Quá khứ đơn (Past Simple) diễn tả hành động ĐÃ XẢY RA VÀ CHẤM DỨT HOÀN TOÀN trong quá khứ (có mốc như yesterday, last year, in 2010, between 2000 and 2015).',
      'Khi dùng câu phủ định hoặc câu hỏi với động từ thường ở Quá khứ đơn, trợ động từ "did" đã gánh thì quá khứ nên động từ chính phải trả về dạng NGUYÊN MẪU (không thêm -ed nữa).',
    ],
    formulas: [
      'Hiện tại đơn: S + V(s/es) | Phủ định: S + do/does + not + V-nguyên mẫu',
      'Quá khứ đơn: S + V2/ed (hoặc was/were) | Phủ định: S + did + not + V-nguyên mẫu',
    ],
    whenAndHow: [
      'Trong Writing Task 1: Thấy trục năm là 1995–2010 → toàn bộ bài chia Quá khứ đơn.',
      'Trong Speaking Part 2: Khi kể một trải nghiệm đã qua (a trip you took last year), giữ mạch Quá khứ đơn ổn định.',
    ],
    examples: [
      {
        en: 'In 2015, the percentage of car users dropped to 30%.',
        vi: 'Vào năm 2015, tỷ lệ người đi ô tô đã giảm xuống còn 30%.',
        structureNote:
          'Có mốc năm quá khứ "In 2015" → dùng Quá khứ đơn "dropped".',
      },
      {
        en: 'People usually spend more time online when they feel stressed.',
        vi: 'Mọi người thường dành nhiều thời gian lên mạng hơn khi họ thấy căng thẳng.',
        structureNote:
          'Thói quen/xu hướng chung → dùng Hiện tại đơn "spend", "feel".',
      },
    ],
    ieltsApplications: [
      'Writing Task 1: Chọn sai thì là lỗi phổ biến nhất khiến bài biểu đồ bị kẹt ở Band 5.0.',
      'Speaking Part 2: Giữ đúng thì quá khứ khi kể chuyện giúp cải thiện tiêu chí Grammatical Accuracy.',
    ],
    commonMistakes: [
      {
        wrong: 'I did not went to school yesterday.',
        right: 'I did not go to school yesterday.',
        explanationVi:
          'Sau trợ động từ "did not", động từ phải đưa về nguyên mẫu là "go", không dùng "went".',
      },
      {
        wrong: 'In 2005, the number of tourists increases sharply.',
        right: 'In 2005, the number of tourists increased sharply.',
        explanationVi:
          'Năm 2005 đã qua, không được dùng Hiện tại đơn "increases".',
      },
    ],
    comparisons: [
      {
        title: 'Was/Were vs Did',
        detailVi:
          'Dùng "was/were" với tính từ/danh từ/nơi chốn (I was busy yesterday). Dùng "did" khi mượn trợ động từ cho động từ thường (Did you go out?).',
      },
    ],
    guidedPractice: [
      {
        id: 'fg2-gp1',
        prompt:
          'Between 2000 and 2010, the price of houses in the city _____ by 40%.',
        options: ['rises', 'rose', 'did rose'],
        correctIndex: 1,
        explanationVi:
          'Giai đoạn 2000–2010 đã kết thúc trong quá khứ nên dùng động từ quá khứ của "rise" là "rose".',
      },
    ],
    independentPractice: [
      {
        id: 'fg2-ip1',
        prompt: 'Chọn câu đúng:',
        options: [
          'She did not liked the food at that restaurant.',
          'She was not like the food at that restaurant.',
          'She did not like the food at that restaurant.',
        ],
        correctIndex: 2,
        explanationVi:
          'Phủ định quá khứ với động từ thường "like" dùng "did not + V-nguyên mẫu (like)".',
      },
      {
        id: 'fg2-ip2',
        prompt:
          'Nowadays, many teenagers _____ information mainly through short videos.',
        options: ['access', 'accessed', 'accesses'],
        correctIndex: 0,
        explanationVi:
          '"Nowadays" chỉ hiện tại và "many teenagers" là chủ ngữ số nhiều → dùng Hiện tại đơn nguyên mẫu "access".',
      },
    ],
    answerSummaryNote:
      'Đạt 100% câu hỏi Independent Practice để nắm chắc bước chuyển thì cho Task 1.',
    summary: [
      'Luôn nhìn mốc thời gian trước khi chia động từ.',
      'Sau do/does/did luôn là động từ nguyên mẫu.',
      'Writing Task 1 có năm trong quá khứ dùng Past Simple.',
    ],
    reviewQuestions: [
      'Nếu đề Writing Task 1 ghi "from 1990 to 2005", bạn sẽ dùng thì gì cho toàn bài?',
    ],
    keyGrammarNote: {
      topic: 'Present Simple vs Past Simple',
      formula: 'Present: S + V(s/es) | Past: S + V2/ed (Phủ định: didn’t + V0)',
      usage:
        'Hiện tại đơn cho thói quen/hiện tại; Quá khứ đơn cho sự việc/số liệu đã chấm dứt ở mốc thời gian quá khứ.',
      example:
        'In 2015, car sales rose sharply. / Nowadays, people use public transport more.',
      commonMistake:
        'Chia quá khứ sau didn’t (didn’t went) hoặc quên chia quá khứ khi có năm (In 2010, sales increase).',
      ieltsApplication:
        'Tránh lỗi mất điểm thì trong Writing Task 1 & Speaking Part 2.',
    },
  },
  {
    id: 'f-pron-1',
    stageId: 1,
    moduleCode: 'Pronunciation 1',
    moduleTitle: 'Final Sounds & Word Stress',
    category: 'pronunciation',
    level: 'A1',
    title:
      'Âm cuối (Final Sounds) & Trọng âm từ — Chìa khóa để không nghe nhầm',
    estimatedMinutes: 20,
    overview:
      'Người Việt thường có thói quen bỏ rơi âm cuối (như /s/, /t/, /d/, /k/, /z/) khiến từ nghe bị lẫn lộn (ví dụ "like" thành "lie", "nine" thành "night") và khiến tai không bắt được từ khi luyện Listening.',
    objectives: [
      'Hiểu tầm quan trọng của âm cuối trong việc phân biệt nghĩa từ vựng tiếng Anh.',
      'Nhận biết quy tắc phát âm đuôi -s/-es và -ed cơ bản.',
      'Nắm quy tắc nhấn trọng âm giúp nói tự nhiên và nghe rõ hơn.',
    ],
    prerequisites: [
      'Không yêu cầu kiến thức trước, dành cho người mới bắt đầu.',
    ],
    theoryExplanation: [
      'Tiếng Việt không bật hơi âm cuối mạnh như tiếng Anh. Trong tiếng Anh, âm cuối là bộ phận phân biệt hai từ hoàn toàn khác nhau: "write" (/raɪt/) khác với "rice" (/raɪs/) và "ride" (/raɪd/).',
      'Khi bạn tự phát âm thiếu âm cuối, não bộ của bạn cũng không quen nhận diện âm đó trong bài nghe IELTS Listening (ví dụ nghe thiếu số nhiều -s ở bài điền từ là mất điểm ngay!).',
      'Ngoài âm cuối, mỗi từ tiếng Anh có từ 2 âm tiết trở lên đều có một âm tiết được đọc to, cao và rõ hơn gọi là Trọng âm (Word Stress), ký hiệu bằng dấu phẩy trên (ˈ) trong phiên âm IPA.',
    ],
    formulas: [
      'Đọc đủ âm cuối: Đọc hết âm tiết cuối rồi nhẹ nhàng đóng luồng hơi bằng phụ âm cuối (không cần gồng quá mạnh).',
      'Quy tắc đuôi -ed: /ɪd/ sau t, d (wanted, needed) | /t/ sau âm vô thanh (worked, watched) | /d/ sau âm hữu thanh (played, lived).',
    ],
    whenAndHow: [
      'Khi học bất kỳ từ vựng mới nào, luôn bấm nút nghe 🔊 và nhìn phiên âm IPA để kiểm tra âm cuối và dấu trọng âm ˈ.',
    ],
    examples: [
      {
        en: 'five /faɪv/ vs fine /faɪn/ vs fight /faɪt/',
        vi: 'số năm vs tốt/đẹp vs chiến đấu',
        structureNote: 'Chỉ khác nhau đúng 1 âm cuối /v/, /n/, /t/.',
      },
      {
        en: 'ˈrecord (danh từ: bản ghi) vs reˈcord (động từ: ghi âm)',
        vi: 'Cùng mặt chữ nhưng đổi trọng âm sẽ đổi loại từ',
        structureNote:
          'Danh từ 2 âm tiết thường nhấn âm 1; động từ 2 âm tiết thường nhấn âm 2.',
      },
    ],
    ieltsApplications: [
      'Listening: Bắt được đuôi số nhiều -s/-es khi làm dạng Form/Note Completion (sai số ít/số nhiều bị tính là 0 điểm câu đó).',
      'Speaking: Cải thiện tiêu chí Pronunciation (Intelligibility — người nghe hiểu dễ dàng).',
    ],
    commonMistakes: [
      {
        wrong: 'Đọc "students" thành "student" (bỏ mất /s/)',
        right: 'Bật nhẹ âm /ts/ ở cuối: /ˈstjuː.dənts/',
        explanationVi:
          'Trong IELTS Listening, nếu đáp án là "students" mà bạn viết "student", bạn bị mất điểm hoàn toàn.',
      },
    ],
    comparisons: [
      {
        title: 'Nối âm tự nhiên (Linking)',
        detailVi:
          'Khi một từ kết thúc bằng phụ âm và từ sau bắt đầu bằng nguyên âm, người bản xứ nối liền chúng lại: "an_apple", "turn_off", "worked_in".',
      },
    ],
    guidedPractice: [
      {
        id: 'fp1-gp1',
        prompt:
          'Trong IELTS Listening, nếu người nói đọc "We need three new computers", lỗi phổ biến nhất khiến mất điểm điền từ là gì?',
        options: [
          'Nghe thiếu âm cuối -s ở từ "computers"',
          'Không biết nghĩa từ "three"',
          'Viết hoa chữ cái đầu',
        ],
        correctIndex: 0,
        explanationVi:
          'Bỏ sót âm cuối /z/ của danh từ số nhiều "computers" dẫn đến điền sai "computer".',
      },
    ],
    independentPractice: [
      {
        id: 'fp1-ip1',
        prompt:
          'Từ nào sau đây có đuôi "-ed" đọc thành âm /ɪd/ (thêm 1 âm tiết)?',
        options: ['worked', 'played', 'decided'],
        correctIndex: 2,
        explanationVi:
          '"Decide" kết thúc bằng âm /d/ nên khi thêm "-ed" sẽ đọc là /dɪˈsaɪ.dɪd/ (/ɪd/).',
      },
    ],
    answerSummaryNote:
      'Hãy tập thói quen nghe lại âm cuối mỗi lần học từ vựng mới.',
    summary: [
      'Không bỏ rơi âm cuối /s/, /t/, /d/, /k/, /v/, /n/.',
      'Chú ý dấu trọng âm ˈ trong phiên âm IPA.',
    ],
    reviewQuestions: [
      'Thử đọc to cặp từ "price" (/praɪs/) và "prize" (/praɪz/) xem âm cuối có khác nhau không.',
    ],
  },
  {
    id: 'f-gram-3',
    stageId: 2,
    moduleCode: 'Module 10',
    moduleTitle: 'Complex Sentences & Relative Clauses',
    category: 'grammar',
    level: 'B1',
    title:
      'Mệnh đề quan hệ (Who, Which, That) — Bước nhảy từ câu đơn lên câu phức',
    estimatedMinutes: 30,
    overview:
      'Để vượt qua Band 5.0 Writing & Speaking, bạn không thể chỉ viết toàn câu đơn ngắn rời rạc. Mệnh đề quan hệ là cách dễ nhất và an toàn nhất để tạo câu phức tự nhiên.',
    objectives: [
      'Nối hai câu đơn có chung đối tượng thành một câu phức mạch lạc.',
      'Phân biệt cách dùng "who" (cho người), "which" (cho vật/cả mệnh đề) và "that".',
      'Tránh lỗi lặp chủ ngữ dư thừa khi viết mệnh đề quan hệ.',
    ],
    prerequisites: ['Nắm vững cấu trúc câu đơn S + V + O (Module 1).'],
    theoryExplanation: [
      'Thay vì viết 2 câu rời rạc: "I bought a book. It helps me learn IELTS.", ta thay chữ "It" bằng "which" (hoặc "that") để gộp thành: "I bought a book which helps me learn IELTS."',
      'Dùng "who" thay cho danh từ chỉ người; dùng "which" thay cho danh từ chỉ vật/sự việc.',
      'Đặc biệt trong Writing Task 2, có thể dùng dấu phẩy ", which + V" để nhận xét về cả mệnh đề đứng trước (ví dụ: ..., which reduces air pollution).',
    ],
    formulas: [
      'Danh từ chỉ người + who + V ...',
      'Danh từ chỉ vật + which / that + (S) + V ...',
      'Cả mệnh đề, which + V(chia số ít) ...',
    ],
    whenAndHow: [
      'Dùng khi muốn giải thích thêm thông tin cho một danh từ ngay trong câu thay vì tách thành câu mới.',
    ],
    examples: [
      {
        en: 'Students who practice daily often improve faster.',
        vi: 'Những học sinh mà luyện tập hằng ngày thường tiến bộ nhanh hơn.',
        structureNote: '"who practice daily" bổ nghĩa cho danh từ "Students".',
      },
      {
        en: 'Many people drive private cars, which causes severe traffic congestion.',
        vi: 'Nhiều người lái xe cá nhân, điều này gây ra ùn tắc giao thông nghiêm trọng.',
        structureNote:
          '", which causes..." thay cho cả sự việc "nhiều người lái xe cá nhân", động từ "causes" luôn chia số ít.',
      },
    ],
    ieltsApplications: [
      'Writing Task 2: Tăng trực tiếp điểm Grammatical Range & Accuracy lên Band 6.0–6.5+.',
      'Speaking Part 2: Kéo dài phần miêu tả người/vật/địa điểm mượt mà hơn.',
    ],
    commonMistakes: [
      {
        wrong: 'The teacher who she teaches me is very kind.',
        right: 'The teacher who teaches me is very kind.',
        explanationVi:
          '"Who" đã thay thế cho "she" rồi, tuyệt đối không giữ lại chữ "she" phía sau "who".',
      },
      {
        wrong: 'Traffic is terrible, that wastes a lot of time.',
        right: 'Traffic is terrible, which wastes a lot of time.',
        explanationVi:
          'Không dùng "that" sau dấu phẩy trong mệnh đề quan hệ không xác định.',
      },
    ],
    comparisons: [
      {
        title: 'Who vs Whom vs Which',
        detailVi:
          'Trong Speaking và Writing hiện đại, "who" dùng phổ biến cho người; "which" dùng cho vật và thay thế cả câu sau dấu phẩy.',
      },
    ],
    guidedPractice: [
      {
        id: 'fg3-gp1',
        prompt:
          'Gộp 2 câu: "A library is a quiet place. Students can focus on reading there." (dùng which/where)',
        options: [
          'A library is a quiet place which students can focus on reading there.',
          'A library is a quiet place where students can focus on reading.',
          'A library is a quiet place who students can focus on reading.',
        ],
        correctIndex: 1,
        explanationVi:
          'Thay thế cho nơi chốn ("there" = tại nơi đó), ta dùng trạng từ quan hệ "where" và bỏ chữ "there" thừa.',
      },
    ],
    independentPractice: [
      {
        id: 'fg3-ip1',
        prompt:
          'Điền đại từ quan hệ đúng: "Online courses offer flexible schedules, _____ is ideal for full-time workers."',
        options: ['that', 'which', 'who'],
        correctIndex: 1,
        explanationVi:
          'Đứng sau dấu phẩy và thay thế cho cả mệnh đề phía trước nên bắt buộc dùng "which".',
      },
    ],
    answerSummaryNote:
      'Lưu ngay cấu trúc ", which + V(số ít)" vào Grammar Notebook để dùng trong Writing Task 2.',
    summary: [
      'Who cho người, Which cho vật hoặc cả mệnh đề sau dấu phẩy.',
      'Không lặp lại đại từ (he/she/it/there) sau từ quan hệ.',
    ],
    reviewQuestions: [
      'Hãy viết lại câu: "Technology brings convenience. It also causes distraction." thành 1 câu dùng ", which".',
    ],
    keyGrammarNote: {
      topic: 'Relative Clauses (Mệnh đề quan hệ & ", which + V")',
      formula:
        'Noun (person) + who + V | Noun (thing) + which/that + V | Clause, which + V(s/es)',
      usage: 'Nối câu đơn thành câu phức mạch lạc, tránh lặp danh từ.',
      example: 'Many people work remotely, which saves commuting time.',
      commonMistake:
        'Lặp đại từ (the man who he...) hoặc dùng "that" sau dấu phẩy (, that...).',
      ieltsApplication:
        'Tiêu chí Grammatical Range & Accuracy Band 6.0+ cho cả Writing & Speaking.',
    },
  },
];

export const INITIAL_VOCAB_BANK: VocabItem[] = [
  {
    id: 'voc-1',
    word: 'commute',
    ipa: '/kəˈmjuːt/',
    partOfSpeech: 'verb / noun',
    meaningVi: 'đi lại hằng ngày giữa nhà và nơi làm việc/học tập',
    definitionEn: 'to travel regularly between home and work or school',
    exampleSentence: 'Many office workers commute by bus to save money.',
    collocations: ['daily commute', 'commute to work', 'long commute'],
    synonyms: ['travel regularly'],
    antonyms: ['work remotely'],
    wordFamily: ['commuter (noun)'],
    paraphrases: ['travel to and from work'],
    topic: 'Transport',
    difficulty: 'A2',
    originalSource: {
      skill: 'English Foundation',
      title: 'Basic Daily Life & Transport Vocabulary',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
  {
    id: 'voc-2',
    word: 'convenient',
    ipa: '/kənˈviː.ni.ənt/',
    partOfSpeech: 'adjective',
    meaningVi: 'tiện lợi, thuận tiện',
    definitionEn: 'useful, easy, or quick to do; not causing problems',
    exampleSentence:
      'Online shopping is convenient for people with busy schedules.',
    collocations: ['convenient location', 'be convenient for someone'],
    synonyms: ['handy', 'practical', 'accessible'],
    antonyms: ['inconvenient'],
    wordFamily: [
      'convenience (noun)',
      'conveniently (adverb)',
      'inconvenience (noun)',
    ],
    paraphrases: ['easy to use', 'time-saving'],
    topic: 'Everyday English',
    difficulty: 'A2',
    originalSource: {
      skill: 'English Foundation',
      title: 'Module 1 – Basic Sentence Structure',
      sentence: 'Public transport is very convenient in my hometown.',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
  {
    id: 'voc-3',
    word: 'improve',
    ipa: '/ɪmˈpruːv/',
    partOfSpeech: 'verb',
    meaningVi: 'cải thiện, trở nên tốt hơn',
    definitionEn: 'to become better or to make something better',
    exampleSentence:
      'Listening to short podcasts every day helps improve comprehension.',
    collocations: [
      'improve skills',
      'dramatically improve',
      'room for improvement',
    ],
    synonyms: ['enhance', 'boost', 'develop'],
    antonyms: ['worsen', 'deteriorate'],
    wordFamily: ['improvement (noun)', 'improved (adjective)'],
    paraphrases: ['make better', 'strengthen'],
    topic: 'Education',
    difficulty: 'A1',
    originalSource: {
      skill: 'English Foundation',
      title: 'Core Learning Verbs',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
  {
    id: 'voc-4',
    word: 'affordable',
    ipa: '/əˈfɔː.də.bəl/',
    partOfSpeech: 'adjective',
    meaningVi: 'có giá cả phải chăng, đủ khả năng chi trả',
    definitionEn: 'not expensive; reasonable enough for people to buy',
    exampleSentence:
      'The city needs more affordable housing for young families.',
    collocations: ['affordable price', 'affordable housing'],
    synonyms: ['reasonably priced', 'inexpensive'],
    antonyms: ['expensive', 'costly', 'unaffordable'],
    wordFamily: ['afford (verb)', 'affordability (noun)'],
    paraphrases: ['cheap enough to buy'],
    topic: 'Society',
    difficulty: 'B1',
    originalSource: {
      skill: 'IELTS Topics',
      title: 'Urbanisation & Housing',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
  {
    id: 'voc-5',
    word: 'concentrate',
    ipa: '/ˈkɒn.sən.treɪt/',
    partOfSpeech: 'verb',
    meaningVi: 'tập trung (sự chú ý)',
    definitionEn:
      'to direct your attention or effort toward a particular activity',
    exampleSentence:
      'It is hard to concentrate on studying when the room is noisy.',
    collocations: ['concentrate on + N/V-ing', 'require concentration'],
    synonyms: ['focus', 'pay attention'],
    antonyms: ['be distracted'],
    wordFamily: ['concentration (noun)', 'concentrated (adjective)'],
    paraphrases: ['give full attention to'],
    topic: 'Education',
    difficulty: 'A2',
    originalSource: {
      skill: 'English Foundation',
      title: 'Study Habits Vocabulary',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
  {
    id: 'voc-6',
    word: 'reduce',
    ipa: '/rɪˈdʒuːs/',
    partOfSpeech: 'verb',
    meaningVi: 'làm giảm bớt (số lượng, kích thước, mức độ)',
    definitionEn:
      'to become or to make something smaller in size, amount, or degree',
    exampleSentence:
      'Using bicycles helps reduce air pollution in crowded cities.',
    collocations: ['reduce pollution', 'significantly reduce', 'reduce stress'],
    synonyms: ['decrease', 'lower', 'cut down on'],
    antonyms: ['increase', 'raise'],
    wordFamily: ['reduction (noun)', 'reduced (adjective)'],
    paraphrases: ['bring down', 'make smaller'],
    topic: 'Environment',
    difficulty: 'A2',
    originalSource: {
      skill: 'English Foundation',
      title: 'Module 10 – Complex Sentences',
      dateAdded: '2026-12-01',
    },
    status: 'new',
    intervalDays: 0,
    nextReviewAt: new Date().toISOString(),
    reviewHistory: [],
  },
];

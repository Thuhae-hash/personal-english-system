import type {
    ListeningPracticeItem,
    NavRouteId,
    ReadingPassageItem,
    SpeakingTopicItem,
    WritingPromptItem
  } from '../types';
  
  export interface IeltsStrategyGuide {
    id: string;
    skill: 'Reading' | 'Listening' | 'Writing' | 'Speaking';
    targetRoute: NavRouteId;
    title: string;
    overviewVi: string;
    coreStrategiesVi: string[];
    commonTrapsVi: string[];
  }
  
  export const IELTS_STRATEGY_GUIDES: IeltsStrategyGuide[] = [
    {
      id: 'strat-reading',
      skill: 'Reading',
      targetRoute: 'reading',
      title: 'Chiến thuật IELTS Reading: Skimming, Scanning & True/False/Not Given',
      overviewVi: 'Đừng dịch từng từ từ đầu tới cuối bài đọc. Hãy đọc câu hỏi trước để xác định từ khóa (tên riêng, con số, thuật ngữ), sau đó quét nhanh đoạn văn tìm vị trí chứa thông tin và đối chiếu Paraphrase.',
      coreStrategiesVi: [
        'Skimming (Đọc lướt): Đọc tiêu đề, câu đầu và câu cuối mỗi đoạn để nắm ý chính (phục vụ Matching Headings).',
        'Scanning (Quét từ khóa): Tìm danh từ riêng, số liệu, năm tháng để định vị câu chứa đáp án trong 10–15 giây.',
        'True / False / Not Given: TRUE = bài đọc xác nhận trùng nghĩa; FALSE = bài đọc nói NGƯỢC/MÂU THUẪN lại câu hỏi; NOT GIVEN = không đủ căn cứ trong bài (không tự suy diễn kiến thức ngoài).'
      ],
      commonTrapsVi: [
        'Chọn FALSE chỉ vì không tìm thấy thông tin (đây phải là NOT GIVEN).',
        'Thấy từ khóa giống hệt trong bài nên chọn ngay mà không đọc kỹ từ phủ định (not, rarely, only, most).'
      ]
    },
    {
      id: 'strat-listening',
      skill: 'Listening',
      targetRoute: 'listening',
      title: 'Chiến thuật IELTS Listening: 4 Sections & Nhận diện bẫy Distractor',
      overviewVi: 'Bài nghe chỉ phát 1 lần. Việc dự đoán loại từ cần điền (danh từ, số, ngày tháng) trước khi audio chạy quyết định hơn 50% điểm số.',
      coreStrategiesVi: [
        'Section 1–2 (Đời sống): Chú ý số điện thoại, đánh vần tên riêng, ngày tháng và bẫy tự sửa thông tin ("actually", "oh sorry, I meant...").',
        'Section 3–4 (Học thuật): Chú ý từ báo hiệu chuyển ý (Signposting: "First of all", "However", "Moving on to") và Paraphrase.',
        'Kiểm tra giới hạn từ (NO MORE THAN TWO WORDS AND/OR A NUMBER) và âm cuối số nhiều (-s/-es).'
      ],
      commonTrapsVi: [
        'Nghe thấy phương án đầu tiên tưởng đúng và ghi ngay, bỏ qua câu đính chính ngay phía sau (Distractor).',
        'Sai chính tả hoặc thiếu -s ở danh từ số nhiều.'
      ]
    },
    {
      id: 'strat-writing',
      skill: 'Writing',
      targetRoute: 'writing',
      title: 'Chiến thuật IELTS Writing: Academic & General Training (4 Tiêu chí)',
      overviewVi: 'Trong tổng điểm Writing, Task 2 chiếm trọng số gấp đôi Task 1. Giám khảo chấm theo 4 tiêu chí chính thức chứ không chấm theo độ "khó" của từ vựng.',
      coreStrategiesVi: [
        'Task 1 Academic (Charts/Maps/Process): Luôn có đoạn Overview (tóm tắt xu hướng/thay đổi nổi bật nhất, KHÔNG chép số liệu chi tiết vào Overview).',
        'Task 1 General Training (Letters): Xác định đúng văn phong (Formal / Semi-formal / Informal) và trả lời đủ cả 3 gạch đầu dòng của đề.',
        'Task 2: Dành 5 phút lập dàn ý (Introduction + 2 Body paragraphs + Conclusion). Mỗi đoạn Body tập trung 1 luận điểm rõ ràng kèm giải thích và ví dụ.'
      ],
      commonTrapsVi: [
        'Nhồi nhét từ vựng "khủng" sai ngữ cảnh khiến câu mất tự nhiên (Unnatural).',
        'Lạc đề hoặc thiếu Overview trong Task 1 Academic (bị kẹt Task Achievement ở Band 5.0).'
      ]
    },
    {
      id: 'strat-speaking',
      skill: 'Speaking',
      targetRoute: 'speaking',
      title: 'Chiến thuật IELTS Speaking: Part 1, Part 2 & Part 3',
      overviewVi: 'Speaking kiểm tra khả năng giao tiếp tự nhiên, mạch lạc theo 4 tiêu chí: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation.',
      coreStrategiesVi: [
        'Part 1 (Trả lời 2–3 câu): Dùng công thức Trả lời trực tiếp → Lý do → Ví dụ ngắn.',
        'Part 2 (1 phút chuẩn bị, 1–2 phút nói): Ghi nhanh từ khóa theo 4 gợi ý trên Cue Card thay vì viết cả câu.',
        'Part 3 (Thảo luận mở rộng): So sánh quá khứ–hiện tại, nêu nguyên nhân–hệ quả và dùng từ nối tự nhiên.'
      ],
      commonTrapsVi: [
        'Trả lời cộc lốc 1 câu quá ngắn hoặc học thuộc lòng văn mẫu khiến giọng cứng và lạc đề.',
        'Bỏ âm cuối khi nói nhanh làm giảm độ dễ hiểu (Pronunciation).'
      ]
    }
  ];
  
  export const LISTENING_ERROR_CATEGORIES = [
    'Không nghe được từ',
    'Không nhận diện được paraphrase',
    'Bị distractor đánh lừa',
    'Sai chính tả',
    'Sai số ít/số nhiều',
    'Sai giới hạn từ',
    'Không theo kịp tốc độ',
    'Không dự đoán được dạng thông tin'
  ];
  
  export const READING_PASSAGES: ReadingPassageItem[] = [
    {
      id: 'read-1',
      title: 'Urban Green Spaces and Mental Health',
      examType: 'Academic',
      level: 'A2',
      topic: 'Environment & Health',
      recommendedMinutes: 15,
      sourceLabel: 'AI-Compiled Practice (Original)',
      paragraphs: [
        '[1] Over the past twenty years, rapid city growth has reduced the amount of natural land available to urban residents. Many modern apartment complexes are built closely together, leaving limited space for trees or public gardens. In response, city planners have started examining how small neighbourhood parks affect daily wellbeing.',
        '[2] A recent community study conducted across three mid-sized towns found that residents who spent at least twenty minutes walking in a tree-lined park three times a week reported lower levels of work-related stress. Researchers noted that even modest green areas—such as pocket gardens between office buildings—helped participants recover focus after long hours in front of computer screens.',
        '[3] However, simply planting grass is not enough to guarantee public use. The survey revealed that poorly lit parks or spaces lacking benches and clean walkways remained largely empty, especially in the evening. Therefore, local governments must combine natural greenery with safe lighting and accessible seating if they wish to encourage regular visits.'
      ],
      questions: [
        {
          id: 'rq-1-1',
          type: 'tfng',
          prompt: '1. Urban expansion during the last two decades has decreased natural land in cities.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'TRUE',
          paragraphNumber: 1,
          evidenceQuote: 'Over the past twenty years, rapid city growth has reduced the amount of natural land available to urban residents.',
          questionKeywords: 'Urban expansion, last two decades, decreased natural land',
          passageParaphrase: 'rapid city growth = urban expansion; twenty years = two decades; reduced = decreased',
          explanationVi: 'Thông tin trong câu hỏi khớp hoàn toàn với câu đầu tiên của đoạn 1.',
          distractorAnalysisVi: 'Không phải FALSE vì không có mâu thuẫn; không phải NOT GIVEN vì thông tin được nêu trực tiếp.',
          relatedLessonId: 'f-gram-2'
        },
        {
          id: 'rq-1-2',
          type: 'tfng',
          prompt: '2. People must spend at least two hours every day in a park to reduce stress.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          paragraphNumber: 2,
          evidenceQuote: 'residents who spent at least twenty minutes walking in a tree-lined park three times a week reported lower levels of work-related stress.',
          questionKeywords: 'two hours every day',
          passageParaphrase: 'twenty minutes ... three times a week (mâu thuẫn trực tiếp với two hours every day)',
          explanationVi: 'Bài đọc ghi chỉ cần 20 phút mỗi lần, 3 lần một tuần—trái ngược với khẳng định "ít nhất 2 tiếng mỗi ngày".',
          distractorAnalysisVi: 'Nhiều người dễ chọn NOT GIVEN nếu bỏ sót chi tiết thời lượng ở đoạn 2; đây là mâu thuẫn trực tiếp nên là FALSE.'
        },
        {
          id: 'rq-1-3',
          type: 'tfng',
          prompt: '3. Pocket gardens cost less money to build than large national parks.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          paragraphNumber: 2,
          evidenceQuote: 'even modest green areas—such as pocket gardens between office buildings—helped participants recover focus',
          questionKeywords: 'cost less money, national parks',
          passageParaphrase: 'Không có thông tin so sánh chi phí xây dựng hay nhắc tới national parks.',
          explanationVi: 'Đoạn 2 có nhắc đến "pocket gardens" nhưng hoàn toàn không đề cập chi phí hay công viên quốc gia.',
          distractorAnalysisVi: 'Không được chọn TRUE chỉ vì nghe hợp lý ngoài đời thực, cũng không chọn FALSE vì bài không phủ nhận.'
        },
        {
          id: 'rq-1-4',
          type: 'sentence_completion',
          prompt: '4. Complete the sentence (ONE WORD ONLY): Parks without adequate lighting or clean walkways were often _____ at night.',
          correctAnswer: 'empty',
          acceptedAnswers: ['empty'],
          paragraphNumber: 3,
          evidenceQuote: 'poorly lit parks or spaces lacking benches and clean walkways remained largely empty, especially in the evening.',
          questionKeywords: 'without adequate lighting, clean walkways, at night',
          passageParaphrase: 'without adequate lighting = poorly lit; at night = in the evening',
          explanationVi: 'Từ cần điền mô tả tình trạng công viên vào buổi tối ("remained largely empty") là tính từ "empty".',
          distractorAnalysisVi: 'Không điền "largely" vì giới hạn đề yêu cầu ONE WORD ONLY và ngữ pháp cần tính từ chính sau "were often".'
        }
      ]
    },
    {
      id: 'read-2',
      title: 'Changing Habits in Daily Commuting',
      examType: 'Academic',
      level: 'B1',
      topic: 'Transport & Urbanisation',
      recommendedMinutes: 18,
      sourceLabel: 'AI-Compiled Practice (Original)',
      paragraphs: [
        '[1] For much of the twentieth century, owning a private car was seen as the ultimate symbol of personal freedom and career success. Urban road networks were expanded primarily to accommodate four-wheeled vehicles, while cyclists and pedestrians were pushed to narrow side paths.',
        '[2] In recent years, however, rising fuel expenses and severe traffic congestion have prompted commuters to reconsider their daily travel choices. Several European municipalities introduced protected bicycle lanes separated from cars by physical barriers. Within three years of installation, bicycle usage along those corridors rose significantly, particularly among office workers travelling distances under five kilometres.',
        '[3] Despite these encouraging figures, cycling does not suit every journey. Heavy rainfall, steep hills, and long suburban routes still make buses or trains indispensable for thousands of residents. Urban transport analysts agree that reliable public transit, rather than relying on a single solution, remains essential for lowering city-wide emissions.'
      ],
      questions: [
        {
          id: 'rq-2-1',
          type: 'matching_headings',
          prompt: '1. Choose the best heading for Paragraph [2]:',
          options: [
            'i. The historical dominance of private automobiles',
            'ii. Safer cycling infrastructure encourages short-distance travel',
            'iii. Why public buses are always slower than bicycles'
          ],
          correctAnswer: 'ii. Safer cycling infrastructure encourages short-distance travel',
          paragraphNumber: 2,
          evidenceQuote: 'Several European municipalities introduced protected bicycle lanes... bicycle usage along those corridors rose significantly, particularly among office workers travelling distances under five kilometres.',
          questionKeywords: 'Paragraph 2 main idea',
          passageParaphrase: 'protected bicycle lanes = safer cycling infrastructure; under five kilometres = short-distance travel',
          explanationVi: 'Đoạn 2 tập trung vào việc làm làn đường riêng bảo vệ người đi xe đạp và kết quả lượng người đi ngắn tăng rõ rệt.',
          distractorAnalysisVi: 'Phương án i là nội dung đoạn 1; phương án iii không hề có thông tin so sánh tốc độ xe buýt và xe đạp.'
        },
        {
          id: 'rq-2-2',
          type: 'ynng',
          prompt: '2. Do the following statements agree with the claims of the writer? "Transport analysts believe cycling alone can solve all urban emission problems."',
          options: ['YES', 'NO', 'NOT GIVEN'],
          correctAnswer: 'NO',
          paragraphNumber: 3,
          evidenceQuote: 'Urban transport analysts agree that reliable public transit, rather than relying on a single solution, remains essential for lowering city-wide emissions.',
          questionKeywords: 'cycling alone can solve all',
          passageParaphrase: 'rather than relying on a single solution (trái ngược với cycling alone)',
          explanationVi: 'NO. Chuyên gia khẳng định cần kết hợp giao thông công cộng đáng tin cậy chứ không dựa vào một giải pháp đơn lẻ.',
          distractorAnalysisVi: 'Khác với NOT GIVEN vì tác giả nêu rõ quan điểm phản bác việc dựa vào một giải pháp duy nhất.'
        },
        {
          id: 'rq-2-3',
          type: 'mcq',
          prompt: '3. Which group adopted protected bicycle lanes most noticeably in Paragraph 2?',
          options: [
            'University students living far outside the city',
            'Office employees commuting short routes under 5 km',
            'Delivery truck drivers avoiding fuel expenses'
          ],
          correctAnswer: 'Office employees commuting short routes under 5 km',
          paragraphNumber: 2,
          evidenceQuote: 'particularly among office workers travelling distances under five kilometres.',
          questionKeywords: 'Which group, most noticeably',
          passageParaphrase: 'office employees = office workers; commuting short routes = travelling distances under five kilometres',
          explanationVi: 'Đáp án trùng khớp trực tiếp với cụm "particularly among office workers travelling distances under five kilometres".',
          distractorAnalysisVi: 'Sinh viên đại học không được nhắc đến; xe tải giao hàng không có trong bài.'
        }
      ]
    },
    {
      id: 'read-3',
      title: 'Employee Guide: Workplace Hybrid Policy',
      examType: 'General Training',
      level: 'A2',
      topic: 'Work & Employment',
      recommendedMinutes: 12,
      sourceLabel: 'AI-Compiled Practice (General Training Original)',
      paragraphs: [
        '[1] Starting next month, all full-time staff members may work from home up to two days per week, provided their core team meetings are attended in person on Tuesdays and Thursdays. Newly hired employees still in their three-month probation period must work on-site five days a week to receive direct mentoring.',
        '[2] To claim a home-office equipment allowance of up to 150 pounds, staff must submit official purchase receipts through the internal HR portal before the final Friday of each quarter. Requests sent by personal email cannot be processed.'
      ],
      questions: [
        {
          id: 'rq-3-1',
          type: 'tfng',
          prompt: '1. Staff in their first two months at the company can work from home on Mondays.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          paragraphNumber: 1,
          evidenceQuote: 'Newly hired employees still in their three-month probation period must work on-site five days a week',
          questionKeywords: 'first two months, work from home',
          passageParaphrase: 'first two months nằm trong three-month probation period → bắt buộc làm tại văn phòng 5 ngày/tuần.',
          explanationVi: 'Nhân viên đang trong 3 tháng thử việc bắt buộc làm tại văn phòng đủ 5 ngày/tuần nên không được làm ở nhà thứ Hai.',
          distractorAnalysisVi: 'Câu hỏi đổi "3 tháng thử việc" thành "2 tháng đầu" để kiểm tra khả năng đối chiếu thời gian.'
        },
        {
          id: 'rq-3-2',
          type: 'short_answer',
          prompt: '2. How should staff submit receipts to claim the equipment allowance? (NO MORE THAN THREE WORDS)',
          correctAnswer: 'internal HR portal',
          acceptedAnswers: ['internal hr portal', 'the internal hr portal', 'hr portal'],
          paragraphNumber: 2,
          evidenceQuote: 'staff must submit official purchase receipts through the internal HR portal',
          questionKeywords: 'How, submit receipts',
          passageParaphrase: 'through the internal HR portal',
          explanationVi: 'Đoạn 2 quy định nộp qua cổng nhân sự nội bộ ("internal HR portal"), không gửi qua email cá nhân.',
          distractorAnalysisVi: '"personal email" là bẫy phủ định ("cannot be processed").'
        }
      ]
    }
  ];
  
  export const LISTENING_PRACTICES: ListeningPracticeItem[] = [
    {
      id: 'list-sec1',
      section: 1,
      title: 'Section 1: Community Sports Centre Membership',
      level: 'A2',
      topic: 'Everyday Dialogue',
      sourceLabel: 'AI-Compiled Practice (Original Audio Script)',
      contextIntroVi: 'Hội thoại đời sống giữa nhân viên lễ tân trung tâm thể thao và khách đăng ký thẻ tập. Chú ý bẫy sửa giá tiền và ngày bắt đầu.',
      transcriptLines: [
        { speaker: 'Receptionist', text: 'Good afternoon, Harbour Sports Centre. How can I assist you today?' },
        { speaker: 'Member', text: 'Hello, I would like to sign up for the monthly gym and swimming membership.' },
        { speaker: 'Receptionist', text: 'Certainly. Our standard monthly fee is forty-five pounds, although since you mentioned you are a local resident, the discounted rate is thirty-eight pounds.' },
        { speaker: 'Member', text: 'Oh, thirty-eight pounds sounds great! Can I start using the pool this Wednesday?' },
        { speaker: 'Receptionist', text: 'Actually, the swimming pool is closed for cleaning on Wednesday, so your membership will start on Thursday the twelfth of May. Please bring a proof of address, not your bank card, when you come.' }
      ],
      questions: [
        {
          id: 'lq-1-1',
          type: 'form_completion',
          prompt: '1. Monthly membership fee for local residents: £ _____ (ONE NUMBER)',
          correctAnswer: '38',
          acceptedAnswers: ['38', 'thirty-eight', 'thirty eight'],
          evidenceLineIndex: 2,
          signalWords: 'although since you mentioned you are a local resident',
          paraphraseNote: 'discounted rate for local resident = fee for local residents',
          distractorNote: '45 pounds là mức giá tiêu chuẩn trước khi giảm cho cư dân địa phương.',
          explanationVi: 'Lễ tân nhắc 45 bảng trước nhưng sau từ "although" chốt lại mức ưu đãi cho cư dân địa phương là 38 bảng.',
          wrongOptionsReasonVi: 'Điền 45 là dính bẫy Distractor mức giá thường.'
        },
        {
          id: 'lq-1-2',
          type: 'mcq',
          prompt: '2. On which day will the member begin using the facility?',
          options: ['Wednesday 11 May', 'Thursday 12 May', 'Friday 13 May'],
          correctAnswer: 'Thursday 12 May',
          evidenceLineIndex: 4,
          signalWords: 'Actually, ... closed for cleaning on Wednesday, so...',
          paraphraseNote: 'membership will start on = begin using',
          distractorNote: 'Khách hỏi "this Wednesday" nhưng bị từ chối vì hồ bơi đóng cửa bảo trì.',
          explanationVi: 'Từ báo hiệu "Actually" cho biết thứ Tư đóng cửa dọn dẹp, ngày bắt đầu thực tế là Thursday 12 May.',
          wrongOptionsReasonVi: 'Wednesday là ngày khách tự đề xuất chứ không phải ngày được duyệt.'
        },
        {
          id: 'lq-1-3',
          type: 'short_answer',
          prompt: '3. What document must the member bring? (NO MORE THAN THREE WORDS)',
          correctAnswer: 'proof of address',
          acceptedAnswers: ['proof of address', 'a proof of address'],
          evidenceLineIndex: 4,
          signalWords: 'Please bring ..., not your bank card',
          paraphraseNote: 'bring = document must bring',
          distractorNote: 'Bank card bị phủ định ngay sau đó ("not your bank card").',
          explanationVi: 'Người nghe cần chú ý cụm "proof of address" (giấy xác nhận địa chỉ).',
          wrongOptionsReasonVi: 'Viết "bank card" là nghe sót chữ "not".'
        }
      ]
    },
    {
      id: 'list-sec3',
      section: 3,
      title: 'Section 3: University Research Project Discussion',
      level: 'B1',
      topic: 'Education & Study Habits',
      sourceLabel: 'AI-Compiled Practice (Original Audio Script)',
      contextIntroVi: 'Thảo luận nhóm giữa hai sinh viên về đề tài nghiên cứu thói quen ngủ và hiệu quả học tập. Chú ý thái độ đồng ý/phản đối.',
      transcriptLines: [
        { speaker: 'Liam', text: 'Maya, for our psychology presentation, I thought we could hand out paper questionnaires to a hundred students.' },
        { speaker: 'Maya', text: 'Paper forms take ages to enter into a spreadsheet, Liam. What if we create a short online survey instead? Students can fill it out on their phones in two minutes.' },
        { speaker: 'Liam', text: 'Good point, an online survey is far more practical. What about the main focus? Should we measure exam grades?' },
        { speaker: 'Maya', text: 'Grades depend on too many factors like previous knowledge. Let us focus on morning concentration levels after sleeping under six hours.' }
      ],
      questions: [
        {
          id: 'lq-3-1',
          type: 'mcq',
          prompt: '1. How do the students finally decide to collect data?',
          options: ['Paper questionnaires', 'An online survey', 'Face-to-face interviews'],
          correctAnswer: 'An online survey',
          evidenceLineIndex: 2,
          signalWords: 'Good point, ... is far more practical',
          paraphraseNote: 'decide to collect data = đồng thuận phương án cuối cùng',
          distractorNote: 'Liam đề xuất "paper questionnaires" lúc đầu nhưng Maya phản đối vì nhập liệu lâu.',
          explanationVi: 'Cả hai chốt sử dụng "online survey" sau khi Liam đồng ý với lý do của Maya.',
          wrongOptionsReasonVi: 'Paper questionnaires chỉ là ý tưởng ban đầu bị bác bỏ.'
        },
        {
          id: 'lq-3-2',
          type: 'note_completion',
          prompt: '2. Research focus: Morning _____ levels after sleeping under six hours. (ONE WORD ONLY)',
          correctAnswer: 'concentration',
          acceptedAnswers: ['concentration'],
          evidenceLineIndex: 3,
          signalWords: 'Let us focus on',
          paraphraseNote: 'main focus = Let us focus on',
          distractorNote: 'Exam grades được nhắc tới ở câu hỏi trước nhưng bị Maya loại bỏ.',
          explanationVi: 'Từ cần điền ngay giữa "morning ... levels" là danh từ "concentration".',
          wrongOptionsReasonVi: 'Không điền "exam grades" vì Maya nói điểm số phụ thuộc quá nhiều yếu tố khác.'
        }
      ]
    }
  ];
  
  export const WRITING_PROMPTS: WritingPromptItem[] = [
    {
      id: 'wrt-ac-t1-chart',
      task: 'Task 1',
      examType: 'Academic',
      category: 'Charts & Graphs',
      level: 'A2',
      title: 'Academic Task 1 (Chart): Phương tiện đi làm của người dân thành phố (2010–2020)',
      promptText: 'The chart below shows the percentage of commuters in a European city using three modes of transport (Private Cars, Public Buses, and Bicycles) in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      dataSummary: 'Số liệu tham khảo để luyện tập: Năm 2010: Private Cars 58%, Public Buses 27%, Bicycles 15%. Năm 2020: Private Cars 41%, Public Buses 32%, Bicycles 27%.',
      targetWords: 150,
      recommendedMinutes: 20,
      sourceLabel: 'AI-Compiled Practice (Original)',
      planningChecklistVi: [
        'Xác định thì: Cả hai mốc 2010 và 2020 đều đã qua → dùng Quá khứ đơn (Past Simple).',
        'Viết Introduction: Paraphrase đề bài (The bar chart illustrates the proportion of commuters travelling by...).',
        'Viết Overview (2 câu): Nêu 2 ý lớn — ô tô giảm nhưng vẫn phổ biến nhất; xe đạp và xe buýt cùng tăng (xe đạp tăng mạnh nhất). Không nhét số % vào Overview.',
        'Body 1 & 2: Báo cáo số liệu chính xác kèm câu so sánh (whereas / while / compared to).'
      ],
      usefulStructures: [
        'The chart illustrates the proportion of ... between 2010 and 2020.',
        'Overall, while car usage declined noticeably, cycling experienced the most significant growth.',
        'In 2010, private cars accounted for 58%, before dropping to 41% in 2020.'
      ],
      sampleOutlineVi: [
        'Đoạn 1 (Introduction): Giới thiệu biểu đồ minh họa tỷ lệ người đi làm dùng 3 loại phương tiện năm 2010 và 2020.',
        'Đoạn 2 (Overview): Xu hướng giảm của xe hơi, xu hướng tăng của xe buýt và xe đạp.',
        'Đoạn 3 (Body 1): Mô tả số liệu Private Cars (58% → 41%).',
        'Đoạn 4 (Body 2): Mô tả Public Buses (27% → 32%) và Bicycles (15% → 27%).'
      ]
    },
    {
      id: 'wrt-ac-t1-map',
      task: 'Task 1',
      examType: 'Academic',
      category: 'Maps & Process',
      level: 'B1',
      title: 'Academic Task 1 (Map / Process): Sự thay đổi của thư viện trường đại học',
      promptText: 'The diagrams below show the layout of a university library in 2005 and its current layout. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      dataSummary: 'Mô tả thay đổi: Năm 2005: Cửa vào ở phía Nam; Quầy mượn sách ở giữa; Khu giá sách cũ ở phía Đông; Bãi cỏ trống ở phía Tây. Hiện tại: Thêm khu tự học máy tính ở phía Tây (thay bãi cỏ); Quầy mượn sách chuyển sang góc Đông Nam thành quầy tự phục vụ; Mở rộng phòng đọc yên tĩnh ở phía Bắc.',
      targetWords: 150,
      recommendedMinutes: 20,
      sourceLabel: 'AI-Compiled Practice (Original)',
      planningChecklistVi: [
        'Dùng Quá khứ đơn cho bản đồ 2005, Hiện tại hoàn thành (has been replaced / was converted) cho thay đổi tới hiện tại.',
        'Overview: Thư viện được hiện đại hóa rõ rệt với việc bổ sung khu máy tính và mở rộng không gian tự học.',
        'Dùng từ vựng chỉ phương hướng (to the east, in the south-east corner) và bị động (was replaced by, was transformed into).'
      ],
      usefulStructures: [
        'The diagrams illustrate how the university library has changed since 2005.',
        'The open lawn in the west was replaced by a computer study area.',
        'The quiet reading room in the north has been expanded.'
      ],
      sampleOutlineVi: [
        'Introduction: Giới thiệu sơ đồ thay đổi bố cục thư viện từ 2005 đến nay.',
        'Overview: Thay đổi chính là số hóa (máy tính, quầy tự phục vụ) và mở rộng khu đọc.',
        'Body 1: Thay đổi ở phía Tây & phía Bắc.',
        'Body 2: Thay đổi ở khu vực trung tâm & phía Đông Nam.'
      ]
    },
    {
      id: 'wrt-gt-t1-letter',
      task: 'Task 1',
      examType: 'General Training',
      category: 'General Training Letters',
      level: 'A2',
      title: 'General Training Task 1 (Semi-formal Letter): Đề nghị gia hạn sách thư viện',
      promptText: 'You borrowed three books from your local public library, but you cannot return them on time because you had to travel unexpectedly for work. Write a letter to the librarian. In your letter: (1) explain why you cannot return the books on time, (2) give details of the books you borrowed, (3) ask to extend the borrowing period.',
      targetWords: 150,
      recommendedMinutes: 20,
      sourceLabel: 'AI-Compiled Practice (General Training Original)',
      planningChecklistVi: [
        'Xác định văn phong: Semi-formal (Lịch sự nhưng thân thiện: Dear Sir or Madam / Dear Librarian, kết thư Yours faithfully / Kind regards).',
        'Kiểm tra đủ 3 ý yêu cầu: (1) Lý do đi công tác đột xuất, (2) Thông tin sách đang mượn, (3) Xin gia hạn thêm bao nhiêu ngày.',
        'Mỗi ý viết thành 1 đoạn ngắn rõ ràng.'
      ],
      usefulStructures: [
        'I am writing to apologise for not being able to return my borrowed books on time.',
        'Due to an unexpected work trip, I will be away until next Friday.',
        'Would it be possible to extend the loan period by one week?'
      ],
      sampleOutlineVi: [
        'Lời chào: Dear Librarian,',
        'Đoạn 1: Nêu mục đích viết thư & giải thích lý do đi công tác đột xuất.',
        'Đoạn 2: Cung cấp tên sách / mã thẻ thư viện.',
        'Đoạn 3: Đề nghị gia hạn + cảm ơn + Kết thư lịch sự.'
      ]
    },
    {
      id: 'wrt-t2-opinion',
      task: 'Task 2',
      examType: 'Academic',
      category: 'Opinion Essay',
      level: 'B1',
      title: 'Task 2 (Opinion Essay): Học kỹ năng thực tế vs Kiến thức hàn lâm ở trường',
      promptText: 'Some people believe that schools should spend more time teaching practical life skills such as managing money and cooking rather than traditional academic subjects. To what extent do you agree or disagree?',
      targetWords: 250,
      recommendedMinutes: 40,
      sourceLabel: 'AI-Compiled Practice (Original)',
      planningChecklistVi: [
        'Xác định rõ quan điểm ngay ở Introduction (VD: Đồng ý một phần — cả hai đều cần thiết, không nên bỏ hẳn môn học thuật).',
        'Body 1: Lợi ích của kỹ năng thực tế (quản lý tài chính cá nhân, sống tự lập sớm).',
        'Body 2: Vai trò không thể thay thế của môn học thuật (tư duy logic, nền tảng nghề nghiệp chuyên môn).',
        'Conclusion: Tóm tắt lại quan điểm cân bằng, không đưa thêm ý mới.'
      ],
      usefulStructures: [
        'While practical life skills are undeniably valuable for independence, I believe academic subjects remain equally essential.',
        'Firstly, learning how to manage personal finances prepares teenagers for adulthood.',
        'On the other hand, subjects such as mathematics and science build critical thinking.'
      ],
      sampleOutlineVi: [
        'Introduction: Paraphrase đề + Nêu quan điểm rõ ràng.',
        'Body 1: 1 luận điểm về kỹ năng thực tế + giải thích + ví dụ.',
        'Body 2: 1 luận điểm về kiến thức học thuật + giải thích + ví dụ.',
        'Conclusion: Khẳng định lại quan điểm.'
      ]
    }
  ];
  
  export const SPEAKING_TOPICS: SpeakingTopicItem[] = [
    {
      id: 'spk-p1-routine',
      part: 'Part 1',
      level: 'A2',
      topic: 'Daily Routine & Study',
      title: 'Part 1: Thói quen hàng ngày & Việc học tiếng Anh',
      prepSeconds: 0,
      speakSeconds: 90,
      questions: [
        '1. What is your typical morning routine on weekdays?',
        '2. Do you prefer studying in the morning or in the evening? Why?',
        '3. What part of learning English do you find most challenging?'
      ],
      usefulPhrases: ['kick-start my day', 'concentrate better', 'build a daily habit', 'find it challenging to...'],
      strategyTipVi: 'Mỗi câu Part 1 trả lời khoảng 2–3 câu (20–30 giây): Nêu câu trả lời trực tiếp + 1 lý do hoặc ví dụ ngắn.'
    },
    {
      id: 'spk-p2-skill',
      part: 'Part 2',
      level: 'B1',
      topic: 'Experiences & Skills',
      title: 'Part 2 Cue Card: Một kỹ năng hữu ích bạn đã học được',
      prepSeconds: 60,
      speakSeconds: 120,
      questions: ['Describe a practical skill that you learned and found useful.'],
      cueCardBullets: [
        'What the skill is',
        'When and how you learned it',
        'Why you decided to learn it',
        'And explain how this skill helps you in daily life.'
      ],
      usefulPhrases: ['step out of my comfort zone', 'learn through trial and error', 'save a great deal of time', 'feel proud of my progress'],
      strategyTipVi: 'Dùng 1 phút chuẩn bị để ghi từ khóa cho cả 4 gạch đầu dòng. Nhớ chia đúng thì Quá khứ đơn khi kể lúc bạn học kỹ năng đó.'
    },
    {
      id: 'spk-p3-tech',
      part: 'Part 3',
      level: 'B2',
      topic: 'Technology & Education',
      title: 'Part 3: Công nghệ và Phương pháp học tập hiện đại',
      prepSeconds: 0,
      speakSeconds: 120,
      questions: [
        '1. How has technology changed the way people learn new skills compared to twenty years ago?',
        '2. Do you think online courses will completely replace traditional classrooms in the future?'
      ],
      usefulPhrases: ['compared to the past', 'provide instant access to...', 'lack face-to-face interaction', 'strike a balance between...'],
      strategyTipVi: 'Part 3 hỏi các vấn đề xã hội chung (không kể chuyện cá nhân). Hãy nêu quan điểm, giải thích nguyên nhân và đưa ví dụ khái quát.'
    }
  ];
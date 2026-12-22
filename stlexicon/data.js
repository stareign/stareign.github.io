```javascript
window.ST_LEXICON_DATA = {
  version: "1.0.0",
  languages: [
    {
      id: "en",
      code: "EN",
      name: "Bahasa Inggris",
      native: "English",
      speechLang: "en-US",
      trackLabel: "CEFR A1–B1",
      description: "Jalur utama dari dasar percakapan hingga wawancara kerja dan email profesional.",
      levels: ["A1", "A2", "B1"],
      tryoutMinutes: 8,
      passScore: 75,
      units: [
        {
          id: "en-a1-1",
          level: "A1",
          title: "Perkenalan & To Be",
          summary: "Cara memperkenalkan diri, menyebutkan profesi, dan menyusun kalimat dasar dengan am/is/are.",
          grammar: [
            {
              title: "Subject + be (am / is / are)",
              rule: "Gunakan am untuk I, is untuk he/she/it, dan are untuk you/we/they.",
              example: "I am ready to start. She is a designer. They are from Indonesia."
            },
            {
              title: "Kalimat Negatif & Tanya",
              rule: "Tambahkan not setelah be untuk negatif. Pindahkan be ke depan subjek untuk pertanyaan ya/tidak.",
              example: "I am not late. Are you free tomorrow?"
            }
          ],
          vocab: [
            { word: "introduce", phonetic: "/ˌɪn.trəˈdjuːs/", meaning: "memperkenalkan", example: "Let me introduce myself briefly." },
            { word: "available", phonetic: "/əˈveɪ.lə.bəl/", meaning: "tersedia / luang", example: "I am available this afternoon." },
            { word: "schedule", phonetic: "/ˈskedʒ.uːl/", meaning: "jadwal", example: "My schedule is clear on Friday." },
            { word: "colleague", phonetic: "/ˈkɒl.iːɡ/", meaning: "rekan kerja", example: "She is my new colleague." },
            { word: "confirm", phonetic: "/kənˈfɜːm/", meaning: "mengonfirmasi", example: "Please confirm the meeting time." },
            { word: "polite", phonetic: "/pəˈlaɪt/", meaning: "sopan", example: "A polite greeting makes a good first impression." }
          ],
          listening: [
            { text: "Hello, I am Bintang from Indonesia.", meaning: "Halo, saya Bintang dari Indonesia.", choices: ["Hello, I am Bintang from Indonesia.", "Hello, I am waiting for Indonesia.", "Hello, I can visit Indonesia."] },
            { text: "Are you available for a quick call tomorrow?", meaning: "Apakah kamu luang untuk telepon singkat besok?", choices: ["Are you available for a quick call tomorrow?", "Are you staying at the hotel tomorrow?", "Are you ready for the exam tomorrow?"] }
          ],
          builder: [
            { prompt: "Susun: 'Saya siap untuk rapat hari ini.'", tokens: ["I", "am", "ready", "for", "today's", "meeting."], answer: "I am ready for today's meeting." },
            { prompt: "Susun: 'Apakah dia rekan kerjamu?'", tokens: ["Is", "she", "your", "new", "colleague?"], answer: "Is she your new colleague?" }
          ],
          quiz: [
            { q: "Pilih bentuk 'be' yang benar: They ___ working remotely this week.", options: ["is", "am", "are", "be"], answer: 2, explain: "Subjek jamak 'They' selalu berpasangan dengan 'are'." },
            { q: "Arti paling tepat dari kata 'confirm' adalah...", options: ["menunda", "mengonfirmasi", "membatalkan", "menyalin"], answer: 1, explain: "'Confirm' berarti memastikan atau mengonfirmasi." }
          ]
        },
        {
          id: "en-a1-2",
          level: "A1",
          title: "Rutinitas Harian & Present Simple",
          summary: "Membahas kebiasaan sehari-hari, jam kerja, dan frekuensi dengan present simple.",
          grammar: [
            {
              title: "Verb + s / es untuk He / She / It",
              rule: "Pada kalimat positif present simple, tambahkan -s atau -es untuk subjek orang ketiga tunggal.",
              example: "I review notes daily. He reviews reports every morning."
            },
            {
              title: "Adverbs of Frequency",
              rule: "Letakkan always, usually, often, sometimes, never sebelum kata kerja utama (atau setelah be).",
              example: "I usually check my inbox at nine."
            }
          ],
          vocab: [
            { word: "routine", phonetic: "/ruːˈtiːn/", meaning: "rutinitas", example: "Reading for fifteen minutes is my morning routine." },
            { word: "deadline", phonetic: "/ˈded.laɪn/", meaning: "tenggat waktu", example: "The project deadline is next Monday." },
            { word: "submit", phonetic: "/səbˈmɪt/", meaning: "mengumpulkan / mengirim", example: "Please submit the form before five." },
            { word: "usually", phonetic: "/ˈjuː.ʒu.ə.li/", meaning: "biasanya", example: "I usually start work at eight." },
            { word: "priority", phonetic: "/praɪˈɒr.ə.ti/", meaning: "prioritas", example: "Accuracy is our top priority." },
            { word: "reply", phonetic: "/rɪˈplaɪ/", meaning: "membalas", example: "She always replies to messages quickly." }
          ],
          listening: [
            { text: "I usually check my email before breakfast.", meaning: "Saya biasanya mengecek email sebelum sarapan.", choices: ["I usually check my email before breakfast.", "I always delete my email after lunch.", "I never open my email on Monday."] },
            { text: "Please submit the final report before Friday.", meaning: "Tolong kumpulkan laporan akhir sebelum Jumat.", choices: ["Please print the final report on Tuesday.", "Please submit the final report before Friday.", "Please revise the draft report on Sunday."] }
          ],
          builder: [
            { prompt: "Susun: 'Saya biasanya memulai kerja pukul delapan.'", tokens: ["I", "usually", "start", "work", "at", "eight."], answer: "I usually start work at eight." },
            { prompt: "Susun: 'Dia selalu membalas dengan cepat.'", tokens: ["She", "always", "replies", "very", "quickly."], answer: "She always replies very quickly." }
          ],
          quiz: [
            { q: "Lengkapi: He ___ his tasks every morning.", options: ["check", "checks", "checking", "checked"], answer: 1, explain: "Untuk subjek 'he' di present simple, tambahkan -s menjadi 'checks'." },
            { q: "Kata yang berarti 'tenggat waktu' adalah...", options: ["routine", "priority", "deadline", "reply"], answer: 2, explain: "'Deadline' adalah batas waktu penyelesaian." }
          ]
        },
        {
          id: "en-a2-1",
          level: "A2",
          title: "Pengalaman Lalu & Past Simple",
          summary: "Menceritakan kejadian yang sudah selesai menggunakan kata kerja bentuk lampau (V2).",
          grammar: [
            {
              title: "Regular vs Irregular Verbs",
              rule: "Kata kerja beraturan ditambah -ed (finished, prepared). Kata kerja tidak beraturan berubah bentuk (go -> went, send -> sent).",
              example: "I finished the spreadsheet and sent it yesterday."
            },
            {
              title: "Pertanyaan & Negatif dengan did",
              rule: "Setelah did / did not (didn't), kata kerja kembali ke bentuk dasar (V1).",
              example: "Did you receive the file? I didn't see the attachment."
            }
          ],
          vocab: [
            { word: "prepare", phonetic: "/prɪˈpeər/", meaning: "mempersiapkan", example: "I prepared the slides last night." },
            { word: "receive", phonetic: "/rɪˈsiːv/", meaning: "menerima", example: "We received your application." },
            { word: "improve", phonetic: "/ɪmˈpruːv/", meaning: "meningkatkan / memperbaiki", example: "Daily practice improved my speaking." },
            { word: "mistake", phonetic: "/mɪˈsteɪk/", meaning: "kesalahan", example: "I fixed a small mistake in the formula." },
            { word: "update", phonetic: "/ʌpˈdeɪt/", meaning: "memperbarui", example: "He updated the summary document." },
            { word: "complete", phonetic: "/kəmˈpliːt/", meaning: "menyelesaikan", example: "They completed the task ahead of time." }
          ],
          listening: [
            { text: "We completed the project two days early.", meaning: "Kami menyelesaikan proyek itu dua hari lebih cepat.", choices: ["We delayed the project for two days.", "We completed the project two days early.", "We started the project two days ago."] },
            { text: "Did you receive my updated file yesterday?", meaning: "Apakah kamu menerima file terbaru saya kemarin?", choices: ["Did you receive my updated file yesterday?", "Did you delete my old file yesterday?", "Did you print my weekly file today?"] }
          ],
          builder: [
            { prompt: "Susun: 'Saya mengirim file kemarin.'", tokens: ["I", "sent", "the", "file", "yesterday."], answer: "I sent the file yesterday." },
            { prompt: "Susun: 'Apakah kamu melihat pesanku?'", tokens: ["Did", "you", "see", "my", "message?"], answer: "Did you see my message?" }
          ],
          quiz: [
            { q: "Pilih kalimat lampau yang benar:", options: ["I didn't went there.", "I didn't go there.", "I not go there.", "I don't went there."], answer: 1, explain: "Setelah 'didn't', gunakan bentuk dasar V1 ('go')." },
            { q: "Bentuk lampau (V2) dari 'send' adalah...", options: ["sended", "send", "sent", "sending"], answer: 2, explain: "'Send' adalah irregular verb; bentuk V2-nya 'sent'." }
          ]
        },
        {
          id: "en-a2-2",
          level: "A2",
          title: "Email Kerja & Permintaan Sopan",
          summary: "Membuat permintaan profesional dengan could, would, dan struktur email yang jelas.",
          grammar: [
            {
              title: "Polite Requests (Could / Would you...)",
              rule: "Gunakan Could you...? atau Would you mind + V-ing? agar nada terdengar profesional dan sopan.",
              example: "Could you share the latest link? Would you mind checking this row?"
            },
            {
              title: "Subject & Opening Email",
              rule: "Awali dengan konteks singkat (I am writing regarding...) dan tutup dengan langkah berikutnya yang jelas.",
              example: "I am writing to follow up on my application."
            }
          ],
          vocab: [
            { word: "regarding", phonetic: "/rɪˈɡɑː.dɪŋ/", meaning: "terkait / perihal", example: "I am writing regarding the schedule." },
            { word: "attach", phonetic: "/əˈtætʃ/", meaning: "melampirkan", example: "I have attached the PDF report." },
            { word: "clarify", phonetic: "/ˈklær.ɪ.faɪ/", meaning: "mengklarifikasi / memperjelas", example: "Could you clarify the second point?" },
            { word: "appreciate", phonetic: "/əˈpriː.ʃi.eɪt/", meaning: "menghargai", example: "I appreciate your quick response." },
            { word: "follow up", phonetic: "/ˈfɒl.əʊ ʌp/", meaning: "menindaklanjuti", example: "I wanted to follow up on our chat." },
            { word: "feedback", phonetic: "/ˈfiːd.bæk/", meaning: "masukan / umpan balik", example: "Thank you for the helpful feedback." }
          ],
          listening: [
            { text: "Could you please clarify the deadline for this task?", meaning: "Bisakah kamu memperjelas tenggat waktu untuk tugas ini?", choices: ["Could you please clarify the deadline for this task?", "Could you please cancel the budget for this team?", "Could you please forward the invoice to accounting?"] },
            { text: "Thank you for your time and helpful feedback.", meaning: "Terima kasih atas waktu dan masukanmu yang membantu.", choices: ["Thank you for your call and early arrival.", "Thank you for your time and helpful feedback.", "Thank you for your note and quick delivery."] }
          ],
          builder: [
            { prompt: "Susun: 'Saya menghargai balasan cepat Anda.'", tokens: ["I", "appreciate", "your", "quick", "response."], answer: "I appreciate your quick response." },
            { prompt: "Susun: 'Bisakah Anda membagikan tautan terbaru?'", tokens: ["Could", "you", "share", "the", "latest", "link?"], answer: "Could you share the latest link?" }
          ],
          quiz: [
            { q: "Frasa paling profesional untuk meminta klarifikasi:", options: ["Tell me what this means.", "Could you clarify this point?", "What do you want?", "Say that again."], answer: 1, explain: "'Could you clarify...' jauh lebih sopan dan jelas untuk konteks kerja." },
            { q: "Arti 'attach' dalam email adalah...", options: ["menghapus", "melampirkan", "menolak", "mengarsipkan"], answer: 1, explain: "'Attach' berarti melampirkan file pada email." }
          ]
        },
        {
          id: "en-b1-1",
          level: "B1",
          title: "Opini, Alasan & Connectors",
          summary: "Menghubungkan ide secara runtut memakai although, however, therefore, dan because.",
          grammar: [
            {
              title: "Contrast Connectors (although / however)",
              rule: "Although diikuti klausa dalam satu kalimat. However biasanya mengawali kalimat baru dengan koma.",
              example: "Although it was challenging, we solved it. The timeline is tight; however, it is doable."
            },
            {
              title: "Cause & Result (because / therefore)",
              rule: "Because menjelaskan alasan; therefore menyatakan kesimpulan atau dampak.",
              example: "I automated the sheet because it saved time. Therefore, errors dropped."
            }
          ],
          vocab: [
            { word: "approach", phonetic: "/əˈprəʊtʃ/", meaning: "pendekatan", example: "That is a practical approach." },
            { word: "efficient", phonetic: "/ɪˈfɪʃ.ənt/", meaning: "efisien", example: "Templates make reporting more efficient." },
            { word: "however", phonetic: "/haʊˈev.ər/", meaning: "namun / akan tetapi", example: "The draft looks good; however, check the numbers." },
            { word: "therefore", phonetic: "/ˈðeə.fɔːr/", meaning: "oleh karena itu", example: "We tested early; therefore, launch went smoothly." },
            { word: "reliable", phonetic: "/rɪˈlaɪ.ə.bəl/", meaning: "andal / dapat dipercaya", example: "Always use reliable data sources." },
            { word: "solution", phonetic: "/səˈluː.ʃən/", meaning: "solusi", example: "Let's focus on a simple solution." }
          ],
          listening: [
            { text: "Although the task was complex, we finished on schedule.", meaning: "Meskipun tugasnya rumit, kami selesai tepat waktu.", choices: ["Although the task was complex, we finished on schedule.", "Because the task was simple, we finished late.", "After the task was canceled, we took a break."] },
            { text: "This workflow is faster and more reliable.", meaning: "Alur kerja ini lebih cepat dan lebih andal.", choices: ["This software is older and more expensive.", "This workflow is faster and more reliable.", "This meeting is longer and less clear."] }
          ],
          builder: [
            { prompt: "Susun: 'Oleh karena itu, kita perlu pendekatan baru.'", tokens: ["Therefore,", "we", "need", "a", "new", "approach."], answer: "Therefore, we need a new approach." },
            { prompt: "Susun: 'Meskipun singkat, catatan ini sangat jelas.'", tokens: ["Although", "short,", "this", "note", "is", "very", "clear."], answer: "Although short, this note is very clear." }
          ],
          quiz: [
            { q: "Pilih connector yang tepat: The report was long; ___, it was easy to scan.", options: ["because", "however", "therefore", "unless"], answer: 1, explain: "'However' menunjukkan kontras antara 'panjang' dan 'mudah dipindai'." },
            { q: "Arti dari kata 'reliable' adalah...", options: ["mahal", "andal", "sementara", "rumit"], answer: 1, explain: "'Reliable' berarti dapat diandalkan atau konsisten." }
          ]
        },
        {
          id: "en-b1-2",
          level: "B1",
          title: "Conditionals & Wawancara Kerja",
          summary: "Menjawab pertanyaan situasional dengan First Conditional dan struktur jawaban yang meyakinkan.",
          grammar: [
            {
              title: "First Conditional (If + Present, will + V1)",
              rule: "Digunakan untuk skenario nyata atau rencana masa depan yang mungkin terjadi.",
              example: "If I join your team, I will prioritize accuracy and clear updates."
            },
            {
              title: "STAR Framing untuk Interview",
              rule: "Susun jawaban dengan Situation, Task, Action, dan Result agar terdengar terstruktur.",
              example: "When the sheet had duplicates, I cleaned the data and cut review time by half."
            }
          ],
          vocab: [
            { word: "strength", phonetic: "/streŋθ/", meaning: "kelebihan / kekuatan", example: "Attention to detail is my strength." },
            { word: "adaptable", phonetic: "/əˈdæp.tə.bəl/", meaning: "mudah beradaptasi", example: "I am adaptable to new tools." },
            { word: "handle", phonetic: "/ˈhæn.dəl/", meaning: "menangani", example: "I can handle tight deadlines calmly." },
            { word: "collaborate", phonetic: "/kəˈlæb.ə.reɪt/", meaning: "berkolaborasi", example: "I enjoy collaborating with remote teams." },
            { word: "opportunity", phonetic: "/ˌɒp.əˈtjuː.nə.ti/", meaning: "kesempatan", example: "Thank you for this opportunity." },
            { word: "consistent", phonetic: "/kənˈsɪs.tənt/", meaning: "konsisten", example: "Consistent effort builds fluency." }
          ],
          listening: [
            { text: "If we organize the data first, analysis will be faster.", meaning: "Jika kita merapikan data terlebih dahulu, analisis akan lebih cepat.", choices: ["If we organize the data first, analysis will be faster.", "If we skip the review today, errors will disappear.", "If we close the document now, nothing will save."] },
            { text: "I am adaptable and comfortable learning new tools quickly.", meaning: "Saya mudah beradaptasi dan nyaman mempelajari alat baru dengan cepat.", choices: ["I am tired of learning new tools every week.", "I am adaptable and comfortable learning new tools quickly.", "I prefer working alone without sharing updates."] }
          ],
          builder: [
            { prompt: "Susun: 'Jika kita berlatih setiap hari, kita akan berkembang.'", tokens: ["If", "we", "practice", "daily,", "we", "will", "improve."], answer: "If we practice daily, we will improve." },
            { prompt: "Susun: 'Saya bisa menangani tenggat waktu yang ketat.'", tokens: ["I", "can", "handle", "tight", "deadlines", "calmly."], answer: "I can handle tight deadlines calmly." }
          ],
          quiz: [
            { q: "Lengkapi First Conditional: If she ___ early, we will start at nine.", options: ["arrives", "arrived", "will arrive", "arriving"], answer: 0, explain: "Klausa 'if' pada First Conditional memakai present simple ('arrives')." },
            { q: "Kata yang tepat untuk menggambarkan kemampuan kerja tim adalah...", options: ["collaborate", "hesitate", "delay", "ignore"], answer: 0, explain: "'Collaborate' berarti bekerja sama atau berkolaborasi." }
          ]
        }
      ],
      tryout: [
        { q: "Choose the correct sentence:", options: ["She work remotely every day.", "She works remotely every day.", "She working remotely every day.", "She is work remotely every day."], answer: 1 },
        { q: "Did you ___ the updated report yesterday?", options: ["received", "receives", "receive", "receiving"], answer: 2 },
        { q: "Pick the most polite request for an email:", options: ["Send me the file now.", "Could you please share the latest file?", "Where is the file?", "I need it fast."], answer: 1 },
        { q: "The task was tough; ___, we submitted it on time.", options: ["however", "because", "if", "so that"], answer: 0 },
        { q: "If I practice consistently, my fluency ___ improve.", options: ["will", "was", "did", "been"], answer: 0 },
        { q: "Closest meaning of 'deadline':", options: ["schedule break", "time limit to finish", "meeting agenda", "new colleague"], answer: 1 },
        { q: "Which word means 'dapat diandalkan'?", options: ["urgent", "reliable", "optional", "random"], answer: 1 },
        { q: "He ___ already replied to the client.", options: ["have", "is", "has", "are"], answer: 2 }
      ]
    },
    {
      id: "ja",
      code: "JA",
      name: "Bahasa Jepang",
      native: "日本語",
      speechLang: "ja-JP",
      trackLabel: "JLPT N5 Starter",
      description: "Fondasi sapaan sopan, partikel dasar は/です, dan kosakata harian.",
      levels: ["N5"],
      tryoutMinutes: 5,
      passScore: 70,
      units: [
        {
          id: "ja-n5-1",
          level: "N5",
          title: "Sapaan & Perkenalan Dasar",
          summary: "Salam harian serta pola kalimat A は B です untuk memperkenalkan nama dan asal.",
          grammar: [
            {
              title: "Pola A は B です (wa... desu)",
              rule: "Partikel は dibaca 'wa' dan menandai topik kalimat. です (desu) membuat kalimat terdengar sopan.",
              example: "わたしはビンタンです。(Watashi wa Bintan desu.)"
            },
            {
              title: "Kalimat Tanya dengan か (ka)",
              rule: "Cukup tambahkan か di akhir kalimat sopan untuk mengubahnya menjadi pertanyaan.",
              example: "がくせいですか。(Gakusei desu ka?)"
            }
          ],
          vocab: [
            { word: "こんにちは", phonetic: "Konnichiwa", meaning: "Halo / selamat siang", example: "こんにちは、おげんきですか。" },
            { word: "ありがとう", phonetic: "Arigatou", meaning: "Terima kasih", example: "ありがとうございます。" },
            { word: "わたし", phonetic: "Watashi", meaning: "Saya", example: "わたしはインドネシアじんです。" },
            { word: "なまえ", phonetic: "Namae", meaning: "Nama", example: "おなまえはなんですか。" }
          ],
          listening: [
            { text: "こんにちは", meaning: "Halo / selamat siang", choices: ["こんにちは", "さようなら", "ありがとう"] },
            { text: "ありがとうございます", meaning: "Terima kasih banyak", choices: ["すみません", "ありがとうございます", "おはようございます"] }
          ],
          builder: [
            { prompt: "Susun: 'Saya adalah pelajar.'", tokens: ["わたし", "は", "がくせい", "です。"], answer: "わたし は がくせい です。" }
          ],
          quiz: [
            { q: "Dalam pola A は B です, partikel は dibaca...", options: ["ha", "wa", "ba", "na"], answer: 1, explain: "Sebagai partikel topik, は selalu dibaca 'wa'." },
            { q: "Arti dari ありがとう adalah...", options: ["Maaf", "Permisi", "Terima kasih", "Sampai jumpa"], answer: 2, explain: "'Arigatou' berarti terima kasih." }
          ]
        }
      ],
      tryout: [
        { q: "Apa arti こんにちは?", options: ["Halo / selamat siang", "Selamat malam", "Terima kasih", "Maaf"], answer: 0 },
        { q: "Partikel penanda pertanyaan di akhir kalimat adalah...", options: ["は", "の", "か", "を"], answer: 2 },
        { q: "なまえ berarti...", options: ["Sekolah", "Nama", "Waktu", "Teman"], answer: 1 },
        { q: "Bentuk sopan 'Terima kasih banyak' adalah...", options: ["すみません", "ありがとうございます", "おはよう", "はい"], answer: 1 }
      ]
    },
    {
      id: "zh",
      code: "ZH",
      name: "Bahasa Mandarin",
      native: "中文",
      speechLang: "zh-CN",
      trackLabel: "HSK 1 Starter",
      description: "Pengenalan pinyin, sapaan dasar, dan struktur kalimat S-P-O sederhana.",
      levels: ["HSK 1"],
      tryoutMinutes: 5,
      passScore: 70,
      units: [
        {
          id: "zh-hsk1-1",
          level: "HSK 1",
          title: "Sapaan & Struktur Dasar 是",
          summary: "Kosakata sapaan paling sering dipakai dan cara mengenalkan diri dengan 我是...",
          grammar: [
            {
              title: "Pola S + 是 (shì) + Noun",
              rule: "是 berfungsi seperti 'adalah'. Untuk negatif, tambahkan 不 (bù) menjadi 不是 (bú shì).",
              example: "我是学生。(Wǒ shì xuéshēng.)"
            }
          ],
          vocab: [
            { word: "你好", phonetic: "nǐ hǎo", meaning: "Halo", example: "你好，很高兴认识你。" },
            { word: "谢谢", phonetic: "xièxie", meaning: "Terima kasih", example: "谢谢你的帮助。" },
            { word: "我", phonetic: "wǒ", meaning: "Saya", example: "我是印尼人。" },
            { word: "学习", phonetic: "xuéxí", meaning: "Belajar", example: "我每天学习。" }
          ],
          listening: [
            { text: "你好", meaning: "Halo", choices: ["你好", "再见", "谢谢"] },
            { text: "谢谢", meaning: "Terima kasih", choices: ["对不起", "谢谢", "不客气"] }
          ],
          builder: [
            { prompt: "Susun: 'Saya belajar Mandarin.'", tokens: ["我", "学习", "中文。"], answer: "我 学习 中文。" }
          ],
          quiz: [
            { q: "Pinyin untuk 你好 adalah...", options: ["zài jiàn", "nǐ hǎo", "xièxie", "duìbuqǐ"], answer: 1, explain: "你好 dibaca 'nǐ hǎo' (halo)." },
            { q: "Kata kerja yang berarti 'belajar' adalah...", options: ["谢谢", "我", "学习", "是"], answer: 2, explain: "学习 (xuéxí) berarti belajar." }
          ]
        }
      ],
      tryout: [
        { q: "Apa arti 谢谢 (xièxie)?", options: ["Maaf", "Terima kasih", "Halo", "Sampai jumpa"], answer: 1 },
        { q: "Untuk kalimat 'Saya adalah...', kita pakai pola...", options: ["我叫...", "我是...", "我不...", "我有..."], answer: 1 },
        { q: "Arti kata 学习 adalah...", options: ["Makan", "Tidur", "Belajar", "Bekerja"], answer: 2 },
        { q: "Kata 我 berarti...", options: ["Kamu", "Dia", "Kami", "Saya"], answer: 3 }
      ]
    },
    {
      id: "ko",
      code: "KO",
      name: "Bahasa Korea",
      native: "한국어",
      speechLang: "ko-KR",
      trackLabel: "TOPIK I Starter",
      description: "Dasar ungkapan sopan (해요체), perkenalan diri, dan kosakata percakapan.",
      levels: ["TOPIK I"],
      tryoutMinutes: 5,
      passScore: 70,
      units: [
        {
          id: "ko-t1-1",
          level: "TOPIK I",
          title: "Sapaan & Akhiran Sopan",
          summary: "Sapaan wajib sehari-hari serta pola kalimat 저는 ...입니다/이에요.",
          grammar: [
            {
              title: "Pola 저는 [Nama] 입니다",
              rule: "저는 (jeoneun) artinya 'saya' dalam bentuk sopan. 입니다 (imnida) diletakkan di akhir kalimat formal.",
              example: "저는 빈탕입니다。(Jeoneun Bintan-imnida.)"
            }
          ],
          vocab: [
            { word: "안녕하세요", phonetic: "Annyeonghaseyo", meaning: "Halo (sopan)", example: "안녕하세요! 반갑습니다." },
            { word: "감사합니다", phonetic: "Gamsahamnida", meaning: "Terima kasih (formal)", example: "정말 감사합니다." },
            { word: "네 / 아니요", phonetic: "Ne / Aniyo", meaning: "Ya / Tidak", example: "네, 알겠습니다." },
            { word: "공부하다", phonetic: "Gongbuhada", meaning: "Belajar", example: "한국어를 공부해요." }
          ],
          listening: [
            { text: "안녕하세요", meaning: "Halo (sopan)", choices: ["안녕하세요", "감사합니다", "죄송합니다"] },
            { text: "감사합니다", meaning: "Terima kasih", choices: ["네", "감사합니다", "아니요"] }
          ],
          builder: [
            { prompt: "Susun: 'Saya belajar bahasa Korea.'", tokens: ["저는", "한국어를", "공부해요."], answer: "저는 한국어를 공부해요." }
          ],
          quiz: [
            { q: "Ungkapan 'Terima kasih' formal dalam bahasa Korea adalah...", options: ["안녕하세요", "감사합니다", "아니요", "네"], answer: 1, explain: "감사합니다 (gamsahamnida) adalah bentuk formal terima kasih." },
            { q: "Arti dari 저는 adalah...", options: ["Kamu", "Saya (sopan)", "Besok", "Siapa"], answer: 1, explain: "저는 adalah bentuk sopan dari 'saya' dengan partikel topik." }
          ]
        }
      ],
      tryout: [
        { q: "Apa arti 안녕하세요?", options: ["Halo (sopan)", "Terima kasih", "Tidak", "Sampai jumpa"], answer: 0 },
        { q: "Arti kata 네 adalah...", options: ["Tidak", "Maaf", "Ya", "Terima kasih"], answer: 2 },
        { q: "공부하다 berarti...", options: ["Bekerja", "Belajar", "Beristirahat", "Makan"], answer: 1 },
        { q: "Akhiran formal '...adalah' di akhir kalimat adalah...", options: ["입니다", "하세요", "아니요", "감사"], answer: 0 }
      ]
    }
  ]
};
```

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAktdObkJRuVb45uUGDASshINLoEA1KpYE",
  authDomain: "stareign-apps.firebaseapp.com",
  projectId: "stareign-apps",
  storageBucket: "stareign-apps.firebasestorage.app",
  messagingSenderId: "797221528111",
  appId: "1:797221528111:web:9da3b882a7f0e114b09cda"
};

const DEMO_STORAGE_KEY = "st_lexicon_demo_state_v1";
const DEMO_ACTIVE_KEY = "st_lexicon_demo_active_v1";
const THEME_STORAGE_KEY = "st_lexicon_theme_v1";
const FALLBACK_DATA = {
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
const DATA = (window.ST_LEXICON_DATA && Array.isArray(window.ST_LEXICON_DATA.languages) && window.ST_LEXICON_DATA.languages.length > 0)
  ? window.ST_LEXICON_DATA
  : FALLBACK_DATA;

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
} catch (err) {
  console.warn("Firebase init fallback:", err);
}

const DEFAULT_STATE = function () {
  return {
    activeLang: "en",
    displayName: "Learner",
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastStudyDate: "",
    completedUnits: {},
    srs: {},
    customDeck: [],
    bestTryout: {}
  };
};

let state = DEFAULT_STATE();
let currentUser = null;
let isDemoMode = false;
let authMode = "login";
let toastTimer = null;
let tryoutTimer = null;
let saveDebounce = null;
let activeUnitId = null;
let activeLevelFilter = "ALL";
let activePracticeMode = "srs";

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeImageUrl(url) {
  if (!url || typeof url !== "string") return "";
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch (e) {
    return "";
  }
  return "";
}

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove("show");
  }, 2600);
}

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch (e) {
    // ignore storage errors
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "light" ? "#F4F6FA" : "#0C0E12");
  }
  const btn = $("themeBtn");
  if (btn) {
    btn.setAttribute("aria-label", next === "light" ? "Ganti ke tema gelap" : "Ganti ke tema terang");
    btn.textContent = next === "light" ? "☀" : "☾";
  }
}

function initTheme() {
  let saved = "dark";
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
  } catch (e) {
    saved = "dark";
  }
  applyTheme(saved);
  const btn = $("themeBtn");
  if (btn) {
    btn.addEventListener("click", function () {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }
}

function initSidebar() {
  const sidebar = $("sidebar");
  const backdrop = $("backdrop");
  const openBtn = $("menuToggleBtn");
  const closeBtn = $("menuCloseBtn");

  function openMenu() {
    if (sidebar) sidebar.classList.add("open");
    if (backdrop) backdrop.classList.remove("hidden");
  }
  function closeMenu() {
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.add("hidden");
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (backdrop) backdrop.addEventListener("click", closeMenu);
}

function getLangObj(langId) {
  const list = DATA.languages || [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === langId) return list[i];
  }
  return list[0] || null;
}

function getActiveLang() {
  return getLangObj(state.activeLang);
}

function speakText(text, speechLang, rate) {
  if (!("speechSynthesis" in window)) {
    showToast("Browser kamu belum mendukung audio Speech API.");
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speechLang || "en-US";
    utter.rate = rate || 1.0;
    window.speechSynthesis.speak(utter);
  } catch (err) {
    showToast("Audio gagal diputar di perangkat ini.");
  }
}

function bumpStreakAndXp(xpAmount) {
  state.xp = (Number(state.xp) || 0) + (Number(xpAmount) || 0);
  const today = todayKey();
  if (state.lastStudyDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");
    if (state.lastStudyDate === yKey) {
      state.streak = (Number(state.streak) || 0) + 1;
    } else {
      state.streak = 1;
    }
    state.lastStudyDate = today;
    if (state.streak > (Number(state.bestStreak) || 0)) {
      state.bestStreak = state.streak;
    }
  }
  scheduleSave();
  updateGlobalHud();
}

function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign(DEFAULT_STATE(), parsed);
    }
  } catch (e) {
    // ignore
  }
  return DEFAULT_STATE();
}

function saveDemoState() {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore
  }
}

function updateSyncPill(label, tone) {
  const pill = $("syncStatusPill");
  if (!pill) return;
  pill.textContent = label;
  pill.className = "tag " + (tone || "neutral");
}

function scheduleSave() {
  if (isDemoMode) {
    saveDemoState();
    updateSyncPill("Mode Demo (Lokal)", "warn");
    return;
  }
  if (!currentUser || !db) return;
  updateSyncPill("Menyimpan...", "info");
  if (saveDebounce) clearTimeout(saveDebounce);
  saveDebounce = setTimeout(async function () {
    try {
      const ref = doc(db, "users", currentUser.uid, "data", "stlexicon");
      await setDoc(ref, state, { merge: true });
      updateSyncPill("Tersinkron Firebase", "ok");
    } catch (err) {
      console.warn("Save error:", err);
      updateSyncPill("Gagal Sinkron", "danger");
    }
  }, 450);
}

async function loadCloudState(user) {
  if (!db || !user) return DEFAULT_STATE();
  try {
    const ref = doc(db, "users", user.uid, "data", "stlexicon");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const merged = Object.assign(DEFAULT_STATE(), snap.data());
      if (!merged.displayName && user.displayName) {
        merged.displayName = user.displayName;
      }
      updateSyncPill("Tersinkron Firebase", "ok");
      return merged;
    }
  } catch (err) {
    console.warn("Load error:", err);
    updateSyncPill("Mode Offline", "warn");
  }
  const fresh = DEFAULT_STATE();
  fresh.displayName = user.displayName || (user.email ? user.email.split("@")[0] : "Learner");
  return fresh;
}

function getAllVocabCards(langId) {
  const lang = getLangObj(langId);
  const cards = [];
  if (!lang) return cards;
  (lang.units || []).forEach(function (unit) {
    (unit.vocab || []).forEach(function (v, idx) {
      cards.push({
        key: unit.id + "::" + idx,
        langId: lang.id,
        speechLang: lang.speechLang,
        unitTitle: unit.title,
        word: v.word,
        phonetic: v.phonetic || "",
        meaning: v.meaning,
        example: v.example || ""
      });
    });
  });
  (state.customDeck || []).forEach(function (c, idx) {
    cards.push({
      key: "custom::" + idx,
      langId: lang.id,
      speechLang: lang.speechLang,
      unitTitle: "Custom Deck",
      word: c.word,
      phonetic: "",
      meaning: c.meaning,
      example: c.example || ""
    });
  });
  return cards;
}

function getDueCards(langId) {
  const now = Date.now();
  return getAllVocabCards(langId).filter(function (c) {
    const rec = state.srs && state.srs[c.key];
    if (!rec || !rec.dueAt) return true;
    return rec.dueAt <= now;
  });
}

function rateSrsCard(key, quality) {
  const now = Date.now();
  const prev = (state.srs && state.srs[key]) || { interval: 0, reps: 0, ease: 2.5 };
  let interval = prev.interval;
  let reps = prev.reps;
  let ease = prev.ease;

  if (quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 3;
    else interval = Math.max(1, Math.round(interval * ease));
    reps += 1;
  }
  ease = Math.max(1.3, Number((ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)));
  if (!state.srs) state.srs = {};
  state.srs[key] = {
    interval: interval,
    reps: reps,
    ease: ease,
    dueAt: now + interval * 24 * 60 * 60 * 1000
  };
  bumpStreakAndXp(quality >= 3 ? 6 : 2);
}

function getInitials(name) {
  const parts = String(name || "ST").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(parts[0] || "ST").slice(0, 2).toUpperCase();
}

function updateGlobalHud() {
  const xpBadge = $("topXpBadge");
  if (xpBadge) xpBadge.textContent = (state.xp || 0) + " XP";

  const sideXp = $("sideXpCard");
  if (sideXp) {
    sideXp.innerHTML =
      "<strong>" + (state.xp || 0) + " XP</strong>" +
      "<span>Streak: " + (state.streak || 0) + " hari</span>";
  }

  const demoBanner = $("demoBanner");
  if (demoBanner) {
    demoBanner.classList.toggle("hidden", !isDemoMode);
  }

  const sideAuthBtn = $("sideAuthBtn");
  if (sideAuthBtn) {
    sideAuthBtn.textContent = isDemoMode ? "Keluar Mode Demo" : (currentUser ? "Keluar" : "Masuk");
  }

  const topAvatar = $("topAvatarBtn");
  const photo = currentUser ? safeImageUrl(currentUser.photoURL) : "";
  const labelName = state.displayName || (currentUser && currentUser.displayName) || "Learner";
  if (topAvatar) {
    if (photo) {
      topAvatar.innerHTML = '<img src="' + escapeHtml(photo) + '" alt="Avatar">';
      const img = topAvatar.querySelector("img");
      if (img) {
        img.addEventListener("error", function () {
          topAvatar.textContent = getInitials(labelName);
        }, { once: true });
      }
    } else {
      topAvatar.textContent = getInitials(labelName);
    }
  }
}

function showAuthError(msg) {
  const el = $("authError");
  if (!el) return;
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  el.classList.remove("hidden");
}


function setAppLocked(locked) {
  const gate = $("authGate");
  if (locked) {
    document.body.classList.add("auth-locked");
    if (gate) gate.classList.remove("hidden");
  } else {
    document.body.classList.remove("auth-locked");
    if (gate) gate.classList.add("hidden");
  }
}

function isDemoSessionActive() {
  try {
    return sessionStorage.getItem(DEMO_ACTIVE_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function setDemoSessionActive(active) {
  try {
    if (active) sessionStorage.setItem(DEMO_ACTIVE_KEY, "1");
    else sessionStorage.removeItem(DEMO_ACTIVE_KEY);
  } catch (e) {
    // ignore
  }
}

function setAuthTab(mode) {
  authMode = mode === "register" ? "register" : "login";
  const tabLogin = $("tabLogin");
  const tabReg = $("tabRegister");
  const nameWrap = $("authNameWrap");
  const submitBtn = $("authSubmitBtn");

  if (tabLogin) {
    tabLogin.classList.toggle("active", authMode === "login");
    tabLogin.setAttribute("aria-selected", authMode === "login" ? "true" : "false");
  }
  if (tabReg) {
    tabReg.classList.toggle("active", authMode === "register");
    tabReg.setAttribute("aria-selected", authMode === "register" ? "true" : "false");
  }
  if (nameWrap) nameWrap.classList.toggle("hidden", authMode !== "register");
  if (submitBtn) submitBtn.textContent = authMode === "register" ? "Daftar dengan Email" : "Masuk dengan Email";
  showAuthError("");
}

function initAuthUi() {
  const gate = $("authGate");
  const tabLogin = $("tabLogin");
  const tabReg = $("tabRegister");
  const form = $("authEmailForm");
  const googleBtn = $("authGoogleBtn");
  const demoBtn = $("authDemoBtn");
  const exitDemoBtn = $("exitDemoBtn");
  const sideAuthBtn = $("sideAuthBtn");

  if (tabLogin) tabLogin.addEventListener("click", function () { setAuthTab("login"); });
  if (tabReg) tabReg.addEventListener("click", function () { setAuthTab("register"); });

  if (demoBtn) {
    demoBtn.addEventListener("click", function () {
      isDemoMode = true;
      setDemoSessionActive(true);
      state = loadDemoState();
      setAppLocked(false);
      updateGlobalHud();
      updateSyncPill("Mode Demo (Lokal)", "warn");
      renderCurrentPage();
      showToast("Mode Demo aktif. Data disimpan di perangkat ini.");
    });
  }

  if (exitDemoBtn) {
    exitDemoBtn.addEventListener("click", function () {
      isDemoMode = false;
      setDemoSessionActive(false);
      setAppLocked(true);
      updateGlobalHud();
    });
  }

  if (sideAuthBtn) {
    sideAuthBtn.addEventListener("click", async function () {
      if (isDemoMode) {
        isDemoMode = false;
        setDemoSessionActive(false);
        setAppLocked(true);
        updateGlobalHud();
        return;
      }
      if (auth && currentUser) {
        await signOut(auth);
        setAppLocked(true);
        showToast("Kamu sudah keluar.");
      } else {
        setAppLocked(true);
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!auth) {
        showAuthError("Firebase belum siap. Coba Mode Demo dulu.");
        return;
      }
      const email = ($("authEmail") && $("authEmail").value.trim()) || "";
      const pass = ($("authPass") && $("authPass").value) || "";
      const nick = ($("authName") && $("authName").value.trim()) || "";
      showAuthError("");
      try {
        let cred = null;
        if (authMode === "register") {
          cred = await createUserWithEmailAndPassword(auth, email, pass);
          if (nick) {
            await updateProfile(cred.user, { displayName: nick });
          }
          showToast("Akun berhasil dibuat.");
        } else {
          cred = await signInWithEmailAndPassword(auth, email, pass);
          showToast("Berhasil masuk.");
        }
        if (cred && cred.user) {
          currentUser = cred.user;
          isDemoMode = false;
          setDemoSessionActive(false);
          setAppLocked(false);
          updateGlobalHud();
          renderCurrentPage();
          loadCloudState(cred.user).then(function (cloud) {
            state = cloud;
            updateGlobalHud();
            renderCurrentPage();
          });
        }
      } catch (err) {
        showAuthError(err && err.message ? err.message : "Gagal autentikasi.");
      }
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", async function () {
      if (!auth || !googleProvider) {
        showAuthError("Login Google belum tersedia. Coba Mode Demo.");
        return;
      }
      showAuthError("");
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        if (cred && cred.user) {
          currentUser = cred.user;
          isDemoMode = false;
          setDemoSessionActive(false);
          setAppLocked(false);
          updateGlobalHud();
          renderCurrentPage();
          loadCloudState(cred.user).then(function (cloud) {
            state = cloud;
            updateGlobalHud();
            renderCurrentPage();
          });
        }
        showToast("Berhasil masuk dengan Google.");
      } catch (err) {
        showAuthError(err && err.message ? err.message : "Login Google dibatalkan atau gagal.");
      }
    });
  }

  if (isDemoSessionActive()) {
    isDemoMode = true;
    state = loadDemoState();
    setAppLocked(false);
    updateGlobalHud();
    updateSyncPill("Mode Demo (Lokal)", "warn");
    renderCurrentPage();
  } else {
    setAppLocked(true);
  }

  if (auth) {
    onAuthStateChanged(auth, async function (user) {
      currentUser = user;
      if (user) {
        isDemoMode = false;
        setDemoSessionActive(false);
        setAppLocked(false);
        updateGlobalHud();
        renderCurrentPage();
        state = await loadCloudState(user);
        updateGlobalHud();
        renderCurrentPage();
      } else if (isDemoSessionActive()) {
        isDemoMode = true;
        state = loadDemoState();
        setAppLocked(false);
        updateGlobalHud();
        updateSyncPill("Mode Demo (Lokal)", "warn");
        renderCurrentPage();
      } else {
        setAppLocked(true);
        updateGlobalHud();
      }
    });
  } else if (!isDemoSessionActive()) {
    setAppLocked(true);
  }
}

function renderLangPills(containerId, onSelect) {
  const el = $(containerId);
  if (!el) return;
  el.innerHTML = "";
  (DATA.languages || []).forEach(function (lang) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (lang.id === state.activeLang ? " active" : "");
    btn.textContent = lang.code + " · " + lang.name;
    btn.addEventListener("click", function () {
      state.activeLang = lang.id;
      activeUnitId = null;
      activeLevelFilter = "ALL";
      scheduleSave();
      onSelect(lang);
    });
    el.appendChild(btn);
  });
}

/* ================= HOME PAGE ================= */
function renderHomePage() {
  const lang = getActiveLang();
  if (!lang) return;

  const dueCards = getDueCards(lang.id);
  const completedCount = (lang.units || []).filter(function (u) {
    return !!(state.completedUnits && state.completedUnits[u.id]);
  }).length;
  const totalUnits = (lang.units || []).length;
  const pct = totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0;

  const greeting = $("heroGreeting");
  if (greeting) {
    greeting.textContent = "Halo, " + (state.displayName || "Learner");
  }
  const heroSub = $("heroSub");
  if (heroSub) {
    heroSub.textContent = "Fokus aktif: " + lang.name + " (" + lang.trackLabel + "). Bebas paywall, sinkron ke Firebase.";
  }
  const heroDue = $("heroDueCount");
  if (heroDue) heroDue.textContent = dueCards.length + " kartu jatuh tempo";

  const activeLangTag = $("activeLangTag");
  if (activeLangTag) activeLangTag.textContent = lang.name;

  const langGrid = $("langGrid");
  if (langGrid) {
    langGrid.innerHTML = "";
    (DATA.languages || []).forEach(function (item) {
      const done = (item.units || []).filter(function (u) {
        return !!(state.completedUnits && state.completedUnits[u.id]);
      }).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-card" + (item.id === lang.id ? " active" : "");
      btn.innerHTML =
        '<div class="lang-card-head">' +
          '<span class="lang-code">' + escapeHtml(item.code) + '</span>' +
          '<span class="tag ' + (item.id === lang.id ? "info" : "neutral") + '">' + escapeHtml(item.trackLabel) + '</span>' +
        '</div>' +
        '<div class="lang-name">' + escapeHtml(item.name) + '</div>' +
        '<div class="lang-meta">' + escapeHtml(item.native) + " · " + done + "/" + (item.units || []).length + ' unit</div>';
      btn.addEventListener("click", function () {
        state.activeLang = item.id;
        scheduleSave();
        renderHomePage();
        showToast("Bahasa aktif: " + item.name);
      });
      langGrid.appendChild(btn);
    });
  }

  const kpiUnits = $("kpiUnits");
  if (kpiUnits) kpiUnits.textContent = completedCount + "/" + totalUnits;
  const kpiUnitsBar = $("kpiUnitsBar");
  if (kpiUnitsBar) kpiUnitsBar.style.width = pct + "%";
  const kpiDue = $("kpiDue");
  if (kpiDue) kpiDue.textContent = String(dueCards.length);
  const kpiStreak = $("kpiStreak");
  if (kpiStreak) kpiStreak.textContent = (state.streak || 0) + " hr";
  const kpiBest = $("kpiBestStreak");
  if (kpiBest) kpiBest.textContent = "Terbaik: " + (state.bestStreak || 0) + " hr";
  const kpiTryout = $("kpiTryout");
  if (kpiTryout) {
    const score = state.bestTryout && state.bestTryout[lang.id];
    kpiTryout.textContent = score != null ? score + "%" : "-";
  }

  renderCustomDeckPreview();

  const pName = $("profileNameText");
  if (pName) pName.textContent = state.displayName || "Learner";
  const pEmail = $("profileEmailText");
  if (pEmail) pEmail.textContent = isDemoMode ? "Mode Demo (lokal)" : (currentUser ? currentUser.email : "-");
  const editInput = $("editNameInput");
  if (editInput) editInput.value = state.displayName || "";
  const avatarBig = $("profileAvatarBig");
  if (avatarBig) {
    const photo = currentUser ? safeImageUrl(currentUser.photoURL) : "";
    if (photo) {
      avatarBig.innerHTML = '<img src="' + escapeHtml(photo) + '" alt="Avatar profil">';
      const img = avatarBig.querySelector("img");
      if (img) {
        img.addEventListener("error", function () {
          avatarBig.textContent = getInitials(state.displayName || "Learner");
        }, { once: true });
      }
    } else {
      avatarBig.textContent = getInitials(state.displayName || "Learner");
    }
  }
}

function renderCustomDeckPreview() {
  const countTag = $("customCountTag");
  const listEl = $("customDeckPreview");
  const items = state.customDeck || [];
  if (countTag) countTag.textContent = items.length + " kartu";
  if (!listEl) return;
  if (items.length === 0) {
    listEl.innerHTML = '<li class="muted-sm">Belum ada kartu kustom. Format: kata | arti | contoh</li>';
    return;
  }
  listEl.innerHTML = "";
  items.slice(0, 8).forEach(function (item, idx) {
    const li = document.createElement("li");
    li.className = "custom-item";
    const info = document.createElement("div");
    info.innerHTML =
      "<strong>" + escapeHtml(item.word) + "</strong> — <span>" + escapeHtml(item.meaning) + "</span>" +
      (item.example ? '<div class="muted-sm">' + escapeHtml(item.example) + "</div>" : "");
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-ghost btn-sm";
    del.textContent = "Hapus";
    del.addEventListener("click", function () {
      state.customDeck.splice(idx, 1);
      scheduleSave();
      renderCustomDeckPreview();
      showToast("Kartu kustom dihapus.");
    });
    li.appendChild(info);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

function bindHomeActions() {
  const deckForm = $("customDeckForm");
  if (deckForm) {
    deckForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = $("customDeckInput");
      if (!input) return;
      const lines = input.value.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      let added = 0;
      if (!state.customDeck) state.customDeck = [];
      lines.forEach(function (line) {
        const parts = line.split("|").map(function (p) { return p.trim(); });
        if (parts.length >= 2 && parts[0] && parts[1]) {
          state.customDeck.push({
            word: parts[0],
            meaning: parts[1],
            example: parts[2] || ""
          });
          added += 1;
        }
      });
      if (added === 0) {
        showToast("Gunakan format: kata | arti | contoh");
        return;
      }
      input.value = "";
      scheduleSave();
      renderHomePage();
      showToast(added + " kartu kustom ditambahkan.");
    });
  }

  const clearBtn = $("clearCustomBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      state.customDeck = [];
      scheduleSave();
      renderHomePage();
      showToast("Semua kartu kustom dibersihkan.");
    });
  }

  const editForm = $("editNameForm");
  if (editForm) {
    editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = $("editNameInput");
      if (!input) return;
      const val = input.value.trim();
      if (!val) return;
      state.displayName = val;
      scheduleSave();
      updateGlobalHud();
      renderHomePage();
      showToast("Nama panggilan diperbarui.");
    });
  }
}

/* ================= BELAJAR PAGE ================= */
function renderBelajarPage() {
  renderLangPills("langPills", function () {
    renderBelajarPage();
  });

  const lang = getActiveLang();
  if (!lang) return;
  const sub = $("belajarSub");
  if (sub) sub.textContent = lang.name + " · " + lang.trackLabel + " — " + lang.description;

  const listView = $("unitListView");
  const detailView = $("unitDetailView");

  if (activeUnitId) {
    const unit = (lang.units || []).find(function (u) { return u.id === activeUnitId; });
    if (unit) {
      if (listView) listView.classList.add("hidden");
      if (detailView) detailView.classList.remove("hidden");
      renderUnitDetail(lang, unit);
      return;
    }
    activeUnitId = null;
  }

  if (detailView) detailView.classList.add("hidden");
  if (listView) listView.classList.remove("hidden");

  const levelBar = $("levelFilterBar");
  if (levelBar) {
    levelBar.innerHTML = "";
    ["ALL"].concat(lang.levels || []).forEach(function (lvl) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (activeLevelFilter === lvl ? " active" : "");
      chip.textContent = lvl === "ALL" ? "Semua Level" : lvl;
      chip.addEventListener("click", function () {
        activeLevelFilter = lvl;
        renderBelajarPage();
      });
      levelBar.appendChild(chip);
    });
  }

  const unitList = $("unitList");
  if (!unitList) return;
  unitList.innerHTML = "";
  const filtered = (lang.units || []).filter(function (u) {
    return activeLevelFilter === "ALL" || u.level === activeLevelFilter;
  });
  filtered.forEach(function (u) {
    const isDone = !!(state.completedUnits && state.completedUnits[u.id]);
    const card = document.createElement("div");
    card.className = "unit-card" + (isDone ? " done" : "");
    card.innerHTML =
      '<div class="row-between">' +
        '<span class="tag info">' + escapeHtml(u.level) + '</span>' +
        '<span class="tag ' + (isDone ? "ok" : "neutral") + '">' + (isDone ? "Selesai" : "Belum") + '</span>' +
      '</div>' +
      "<h3>" + escapeHtml(u.title) + "</h3>" +
      "<p>" + escapeHtml(u.summary) + "</p>" +
      '<div class="muted-sm">' + (u.vocab || []).length + " kosakata · " + (u.grammar || []).length + " pola grammar</div>";
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn-secondary btn-sm mt-2";
    openBtn.textContent = isDone ? "Ulangi Unit" : "Buka Unit";
    openBtn.addEventListener("click", function () {
      activeUnitId = u.id;
      renderBelajarPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    card.appendChild(openBtn);
    unitList.appendChild(card);
  });
}

function renderUnitDetail(lang, unit) {
  const isDone = !!(state.completedUnits && state.completedUnits[unit.id]);
  if ($("unitLevelBadge")) $("unitLevelBadge").textContent = unit.level;
  if ($("unitStatusBadge")) {
    $("unitStatusBadge").textContent = isDone ? "Selesai" : "Sedang dipelajari";
    $("unitStatusBadge").className = "tag " + (isDone ? "ok" : "neutral");
  }
  if ($("unitTitle")) $("unitTitle").textContent = unit.title;
  if ($("unitSummary")) $("unitSummary").textContent = unit.summary;

  const gList = $("unitGrammarList");
  if (gList) {
    gList.innerHTML = "";
    (unit.grammar || []).forEach(function (g) {
      const box = document.createElement("div");
      box.className = "grammar-item";
      box.innerHTML =
        "<h4>" + escapeHtml(g.title) + "</h4>" +
        "<p>" + escapeHtml(g.rule) + "</p>" +
        '<div class="grammar-example">' + escapeHtml(g.example) + "</div>";
      gList.appendChild(box);
    });
  }

  const vList = $("unitVocabList");
  if (vList) {
    vList.innerHTML = "";
    (unit.vocab || []).forEach(function (v) {
      const card = document.createElement("div");
      card.className = "vocab-card";
      card.innerHTML =
        '<div class="row-between">' +
          '<span class="vocab-word">' + escapeHtml(v.word) + "</span>" +
          '<span class="vocab-phonetic">' + escapeHtml(v.phonetic || "") + "</span>" +
        "</div>" +
        '<div class="vocab-meaning">' + escapeHtml(v.meaning) + "</div>" +
        (v.example ? '<div class="vocab-ex">' + escapeHtml(v.example) + "</div>" : "");

      const audioRow = document.createElement("div");
      audioRow.className = "row-gap mt-2";
      const play1 = document.createElement("button");
      play1.type = "button";
      play1.className = "btn btn-ghost btn-sm";
      play1.textContent = "Dengar 1×";
      play1.addEventListener("click", function () {
        speakText(v.word, lang.speechLang, 1.0);
      });
      const playSlow = document.createElement("button");
      playSlow.type = "button";
      playSlow.className = "btn btn-ghost btn-sm";
      playSlow.textContent = "Pelan 0.75×";
      playSlow.addEventListener("click", function () {
        speakText(v.word, lang.speechLang, 0.75);
      });
      audioRow.appendChild(play1);
      audioRow.appendChild(playSlow);
      card.appendChild(audioRow);
      vList.appendChild(card);
    });
  }

  const completeBtn = $("completeUnitBtn");
  if (completeBtn) {
    completeBtn.textContent = isDone ? "Sudah Selesai" : "Tandai Unit Selesai (+20 XP)";
    completeBtn.onclick = function () {
      if (!state.completedUnits) state.completedUnits = {};
      if (!state.completedUnits[unit.id]) {
        state.completedUnits[unit.id] = true;
        bumpStreakAndXp(20);
        showToast("Unit selesai! +20 XP");
      } else {
        showToast("Unit ini sudah pernah diselesaikan.");
      }
      renderUnitDetail(lang, unit);
    };
  }

  const nextBtn = $("nextUnitBtn");
  if (nextBtn) {
    const idx = (lang.units || []).findIndex(function (u) { return u.id === unit.id; });
    const nextUnit = (lang.units || [])[idx + 1];
    nextBtn.classList.toggle("hidden", !nextUnit);
    if (nextUnit) {
      nextBtn.onclick = function () {
        activeUnitId = nextUnit.id;
        renderBelajarPage();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }
  }
}

function bindBelajarActions() {
  const backBtn = $("backToUnitsBtn");
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      activeUnitId = null;
      renderBelajarPage();
    });
  }
}

/* ================= LATIHAN PAGE ================= */
function renderLatihanPage() {
  renderLangPills("langPills", function () {
    renderLatihanPage();
  });

  const tabs = document.querySelectorAll("#modeTabs .mode-tab");
  tabs.forEach(function (tab) {
    tab.classList.toggle("active", tab.dataset.mode === activePracticeMode);
  });

  const stage = $("practiceStage");
  if (!stage) return;
  const lang = getActiveLang();
  if (!lang) return;

  if (activePracticeMode === "srs") renderSrsMode(stage, lang);
  else if (activePracticeMode === "listening") renderListeningMode(stage, lang);
  else if (activePracticeMode === "builder") renderBuilderMode(stage, lang);
  else renderQuizMode(stage, lang);
}

function bindLatihanActions() {
  const tabs = document.querySelectorAll("#modeTabs .mode-tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activePracticeMode = tab.dataset.mode || "srs";
      renderLatihanPage();
    });
  });
}

function renderSrsMode(stage, lang) {
  const due = getDueCards(lang.id);
  if (due.length === 0) {
    stage.innerHTML =
      '<div class="prompt-box">' +
        '<div class="prompt-big">Semua kartu sudah ter-review!</div>' +
        '<p class="muted-sm mt-2">Tambah kartu baru lewat Custom Deck di Beranda atau coba mode Listening / Quiz.</p>' +
      "</div>";
    return;
  }
  const card = due[0];
  let revealed = false;

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">' + escapeHtml(card.unitTitle) + "</span>" +
      '<span class="muted-sm">Sisa jatuh tempo: ' + due.length + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div class="prompt-big">' + escapeHtml(card.word) + "</div>" +
      (card.phonetic ? '<div class="vocab-phonetic mt-1">' + escapeHtml(card.phonetic) + "</div>" : "") +
      '<div class="row-gap mt-3">' +
        '<button id="srsPlay1" type="button" class="btn btn-ghost btn-sm">Dengar 1×</button>' +
        '<button id="srsPlaySlow" type="button" class="btn btn-ghost btn-sm">Pelan 0.75×</button>' +
      "</div>" +
      '<div id="srsAnswerBox" class="hidden mt-3">' +
        '<div style="font-size:1.05rem;font-weight:700">' + escapeHtml(card.meaning) + "</div>" +
        (card.example ? '<div class="muted-sm mt-1">' + escapeHtml(card.example) + "</div>" : "") +
      "</div>" +
    "</div>" +
    '<button id="srsRevealBtn" type="button" class="btn btn-primary w-full">Tampilkan Arti</button>' +
    '<div id="srsRateRow" class="srs-actions hidden">' +
      '<button type="button" class="btn btn-danger btn-sm" data-q="1">Ulang</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-q="3">Sulit</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-q="4">Bagus</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-q="5">Mudah</button>' +
    "</div>";

  $("srsPlay1").addEventListener("click", function () { speakText(card.word, card.speechLang, 1.0); });
  $("srsPlaySlow").addEventListener("click", function () { speakText(card.word, card.speechLang, 0.75); });
  $("srsRevealBtn").addEventListener("click", function () {
    if (revealed) return;
    revealed = true;
    $("srsAnswerBox").classList.remove("hidden");
    $("srsRevealBtn").classList.add("hidden");
    $("srsRateRow").classList.remove("hidden");
  });
  stage.querySelectorAll("[data-q]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      rateSrsCard(card.key, Number(btn.dataset.q));
      renderSrsMode(stage, lang);
    });
  });
}

function renderListeningMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.listening || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal listening untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Listening</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<p class="muted-sm">Dengarkan kalimat berikut lalu pilih transkrip yang benar:</p>' +
      '<div class="row-gap mt-3">' +
        '<button id="lstPlay1" type="button" class="btn btn-primary btn-sm">Putar 1×</button>' +
        '<button id="lstPlaySlow" type="button" class="btn btn-secondary btn-sm">Putar 0.75×</button>' +
      "</div>" +
    "</div>" +
    '<div id="lstOptions" class="option-grid"></div>' +
    '<div id="lstFeedback" class="feedback-box hidden"></div>' +
    '<button id="lstNext" type="button" class="btn btn-secondary mt-3 hidden">Soal Berikutnya</button>';

  $("lstPlay1").addEventListener("click", function () { speakText(item.text, lang.speechLang, 1.0); });
  $("lstPlaySlow").addEventListener("click", function () { speakText(item.text, lang.speechLang, 0.75); });

  const optsEl = $("lstOptions");
  let answered = false;
  (item.choices || []).forEach(function (choice) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option-btn";
    b.textContent = choice;
    b.addEventListener("click", function () {
      if (answered) return;
      answered = true;
      const ok = choice === item.text;
      b.classList.add(ok ? "correct" : "wrong");
      if (ok) bumpStreakAndXp(10);
      const fb = $("lstFeedback");
      fb.className = "feedback-box " + (ok ? "ok" : "wrong");
      fb.textContent = (ok ? "Benar! (+10 XP) — " : "Kurang tepat. Jawaban: " + item.text + " — ") + "Arti: " + item.meaning;
      fb.classList.remove("hidden");
      $("lstNext").classList.remove("hidden");
    });
    optsEl.appendChild(b);
  });
  $("lstNext").addEventListener("click", function () {
    renderListeningMode(stage, lang);
  });
}

function renderBuilderMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.builder || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal Grammar Builder untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];
  const bank = item.tokens.slice().sort(function () { return Math.random() - 0.5; });
  const picked = [];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Grammar Builder</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div style="font-weight:700">' + escapeHtml(item.prompt) + "</div>" +
    "</div>" +
    '<div class="muted-sm mb-2">Susunanmu:</div>' +
    '<div id="bAnswer" class="token-answer mb-3"></div>' +
    '<div class="muted-sm mb-2">Pilih kata:</div>' +
    '<div id="bBank" class="token-bank"></div>' +
    '<div class="row-gap mt-3">' +
      '<button id="bCheck" type="button" class="btn btn-primary btn-sm">Cek Jawaban</button>' +
      '<button id="bReset" type="button" class="btn btn-ghost btn-sm">Reset</button>' +
      '<button id="bNext" type="button" class="btn btn-secondary btn-sm hidden">Lanjut</button>' +
    "</div>" +
    '<div id="bFeedback" class="feedback-box hidden"></div>';

  function drawTokens() {
    const ansEl = $("bAnswer");
    const bankEl = $("bBank");
    ansEl.innerHTML = "";
    bankEl.innerHTML = "";
    picked.forEach(function (tok, i) {
      const p = document.createElement("button");
      p.type = "button";
      p.className = "token-pill";
      p.textContent = tok;
      p.addEventListener("click", function () {
        picked.splice(i, 1);
        bank.push(tok);
        drawTokens();
      });
      ansEl.appendChild(p);
    });
    bank.forEach(function (tok, i) {
      const p = document.createElement("button");
      p.type = "button";
      p.className = "token-pill";
      p.textContent = tok;
      p.addEventListener("click", function () {
        bank.splice(i, 1);
        picked.push(tok);
        drawTokens();
      });
      bankEl.appendChild(p);
    });
  }
  drawTokens();

  $("bReset").addEventListener("click", function () {
    while (picked.length) bank.push(picked.pop());
    drawTokens();
    $("bFeedback").classList.add("hidden");
  });

  $("bCheck").addEventListener("click", function () {
    const attempt = picked.join(" ").trim();
    const ok = attempt === item.answer;
    const fb = $("bFeedback");
    fb.className = "feedback-box " + (ok ? "ok" : "wrong");
    fb.textContent = ok ? "Tepat sekali! (+12 XP)" : "Belum pas. Urutan benar: " + item.answer;
    fb.classList.remove("hidden");
    if (ok) {
      bumpStreakAndXp(12);
      $("bNext").classList.remove("hidden");
    }
  });

  $("bNext").addEventListener("click", function () {
    renderBuilderMode(stage, lang);
  });
}

function renderQuizMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.quiz || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal kuis untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Kuis Cepat</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div style="font-size:1.04rem;font-weight:700">' + escapeHtml(item.q) + "</div>" +
    "</div>" +
    '<div id="qOptions" class="option-grid"></div>' +
    '<div id="qFeedback" class="feedback-box hidden"></div>' +
    '<button id="qNext" type="button" class="btn btn-secondary mt-3 hidden">Soal Berikutnya</button>';

  let answered = false;
  const optsEl = $("qOptions");
  (item.options || []).forEach(function (opt, idx) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option-btn";
    b.textContent = opt;
    b.addEventListener("click", function () {
      if (answered) return;
      answered = true;
      const ok = idx === item.answer;
      b.classList.add(ok ? "correct" : "wrong");
      if (!ok && optsEl.children[item.answer]) {
        optsEl.children[item.answer].classList.add("correct");
      }
      if (ok) bumpStreakAndXp(10);
      const fb = $("qFeedback");
      fb.className = "feedback-box " + (ok ? "ok" : "wrong");
      fb.textContent = (ok ? "Benar! (+10 XP) " : "Kurang tepat. ") + (item.explain || "");
      fb.classList.remove("hidden");
      $("qNext").classList.remove("hidden");
    });
    optsEl.appendChild(b);
  });
  $("qNext").addEventListener("click", function () {
    renderQuizMode(stage, lang);
  });
}

/* ================= TRYOUT PAGE ================= */
function renderTryoutPage() {
  if (tryoutTimer) {
    clearInterval(tryoutTimer);
    tryoutTimer = null;
  }
  renderLangPills("langPills", function () {
    renderTryoutPage();
  });

  const lang = getActiveLang();
  if (!lang) return;

  renderCertSection(lang);

  const stage = $("tryoutStage");
  if (!stage) return;
  const best = state.bestTryout && state.bestTryout[lang.id];

  stage.innerHTML =
    '<div class="row-between">' +
      '<div>' +
        '<h2>Tryout ' + escapeHtml(lang.name) + '</h2>' +
        '<p class="muted-sm mt-1">' + (lang.tryout || []).length + " soal · " + (lang.tryoutMinutes || 5) + " menit · Target lulus " + (lang.passScore || 75) + "%</p>" +
      "</div>" +
      '<span class="tag info">Skor Terbaik: ' + (best != null ? best + "%" : "-") + "</span>" +
    "</div>" +
    '<button id="startTryoutBtn" type="button" class="btn btn-primary mt-3">Mulai Tryout Berwaktu</button>';

  $("startTryoutBtn").addEventListener("click", function () {
    startTryoutSession(stage, lang);
  });
}

function startTryoutSession(stage, lang) {
  const questions = lang.tryout || [];
  if (questions.length === 0) return;

  let index = 0;
  let score = 0;
  let remaining = (lang.tryoutMinutes || 5) * 60;

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function finish() {
    if (tryoutTimer) {
      clearInterval(tryoutTimer);
      tryoutTimer = null;
    }
    const pct = Math.round((score / questions.length) * 100);
    if (!state.bestTryout) state.bestTryout = {};
    const prev = state.bestTryout[lang.id];
    if (prev == null || pct > prev) {
      state.bestTryout[lang.id] = pct;
    }
    bumpStreakAndXp(pct >= (lang.passScore || 75) ? 40 : 15);
    renderCertSection(lang);

    stage.innerHTML =
      '<div class="prompt-box">' +
        '<div class="prompt-big">Skor Kamu: ' + pct + "%</div>" +
        '<p class="muted-sm mt-2">Benar ' + score + " dari " + questions.length + " soal. " +
        (pct >= (lang.passScore || 75) ? "Lulus target! Sertifikat siap diunduh di bawah." : "Terus latihan lalu ulangi tryout.") + "</p>" +
      "</div>" +
      '<button id="retryTryoutBtn" type="button" class="btn btn-primary">Ulangi Tryout</button>';

    $("retryTryoutBtn").addEventListener("click", function () {
      renderTryoutPage();
    });
  }

  function drawQuestion() {
    if (index >= questions.length) {
      finish();
      return;
    }
    const q = questions[index];
    stage.innerHTML =
      '<div class="row-between mb-2">' +
        '<span class="tag info">Soal ' + (index + 1) + "/" + questions.length + "</span>" +
        '<span id="trTimer" class="timer-pill">' + formatTime(remaining) + "</span>" +
      "</div>" +
      '<div class="prompt-box">' +
        '<div style="font-size:1.06rem;font-weight:700">' + escapeHtml(q.q) + "</div>" +
      "</div>" +
      '<div id="trOptions" class="option-grid"></div>';

    const opts = $("trOptions");
    (q.options || []).forEach(function (opt, idx) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option-btn";
      b.textContent = opt;
      b.addEventListener("click", function () {
        if (idx === q.answer) score += 1;
        index += 1;
        drawQuestion();
      });
      opts.appendChild(b);
    });
  }

  drawQuestion();
  tryoutTimer = setInterval(function () {
    remaining -= 1;
    const tEl = $("trTimer");
    if (tEl) {
      tEl.textContent = formatTime(Math.max(0, remaining));
      if (remaining <= 30) tEl.classList.add("urgent");
    }
    if (remaining <= 0) {
      finish();
    }
  }, 1000);
}

function renderCertSection(lang) {
  const checklist = $("certChecklist");
  const dlBtn = $("downloadCertBtn");
  const canvas = $("certCanvas");

  const doneCount = (lang.units || []).filter(function (u) {
    return !!(state.completedUnits && state.completedUnits[u.id]);
  }).length;
  const totalUnits = (lang.units || []).length;
  const bestScore = state.bestTryout && state.bestTryout[lang.id];
  const passScore = lang.passScore || 75;
  const unitOk = totalUnits > 0 && doneCount >= totalUnits;
  const scoreOk = bestScore != null && bestScore >= passScore;
  const unlocked = unitOk && scoreOk;

  if (checklist) {
    checklist.innerHTML =
      '<div class="check-row"><span>Selesaikan semua unit ' + escapeHtml(lang.name) + '</span>' +
        '<span class="tag ' + (unitOk ? "ok" : "neutral") + '">' + doneCount + "/" + totalUnits + "</span></div>" +
      '<div class="check-row"><span>Skor Tryout minimal ' + passScore + "%</span>" +
        '<span class="tag ' + (scoreOk ? "ok" : "neutral") + '">' + (bestScore != null ? bestScore + "%" : "Belum ada") + "</span></div>";
  }

  if (canvas) {
    drawCertificateCanvas(canvas, lang, state.displayName || "Learner", bestScore || 0, unlocked);
  }

  if (dlBtn) {
    dlBtn.disabled = !unlocked;
    dlBtn.onclick = function () {
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = "ST-Lexicon-" + lang.code + "-Certificate.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Sertifikat PNG diunduh.");
    };
  }
}

function drawCertificateCanvas(canvas, lang, name, score, unlocked) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#0C0E12";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = unlocked ? "#38BDF8" : "#232834";
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = "#232834";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, w - 144, h - 144);

  ctx.fillStyle = "#38BDF8";
  ctx.font = "700 28px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ST LEXICON  ·  BY STAREIGN.CV", w / 2, 180);

  ctx.fillStyle = "#F3F4F6";
  ctx.font = "800 68px Inter, sans-serif";
  ctx.fillText("Certificate of Completion", w / 2, 300);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 28px Inter, sans-serif";
  ctx.fillText("Dengan ini menyatakan bahwa", w / 2, 410);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 72px Inter, sans-serif";
  ctx.fillText(name, w / 2, 520);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 30px Inter, sans-serif";
  ctx.fillText("telah menyelesaikan track " + lang.name + " (" + lang.trackLabel + ")", w / 2, 620);

  ctx.fillStyle = unlocked ? "#34D399" : "#FBBF24";
  ctx.font = "700 34px Inter, sans-serif";
  ctx.fillText(
    unlocked ? "Skor Tryout: " + score + "%  ·  VERIFIED" : "PRATINJAU — SELESAIKAN SYARAT UNTUK MEMBUKA",
    w / 2,
    720
  );

  ctx.fillStyle = "#64748B";
  ctx.font = "500 24px Inter, sans-serif";
  ctx.fillText("Diterbitkan pada " + todayKey() + "  ·  https://stareign.cv/stlexicon/", w / 2, 920);
}

/* ================= BOOT ================= */
function renderCurrentPage() {
  const page = document.body.dataset.page || "home";
  if (page === "home") renderHomePage();
  else if (page === "belajar") renderBelajarPage();
  else if (page === "latihan") renderLatihanPage();
  else if (page === "tryout") renderTryoutPage();
}

function init() {
  initTheme();
  initSidebar();
  const page = document.body.dataset.page || "home";
  if (page === "home") bindHomeActions();
  else if (page === "belajar") bindBelajarActions();
  else if (page === "latihan") bindLatihanActions();
  setAppLocked(!isDemoSessionActive());
  initAuthUi();
}

init();
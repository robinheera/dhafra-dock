/* Dhafra Dock: writes a name in Arabic letters from English letters, and back.
   Sign-up uses it to fill in the second name box (people check and correct it), and older
   accounts that only have one name use it to show that name in the other language.
   Common names come from the list below; any other name is spelled out sound by sound,
   so it can need a small correction. */
(function () {
  'use strict';

  var HAS_AR = /[؀-ۿ]/;
  var HAS_LAT = /[A-Za-z]/;

  // English spellings (first one is used when going from Arabic to English) -> Arabic
  var LIST = [
    // men
    ['Mohammed|Mohammad|Muhammad|Muhammed|Mohamed|Mohamad|Muhamad|Mohd|Mohammmed', 'محمد'],
    ['Ahmed|Ahmad', 'أحمد'], ['Mahmoud|Mahmood|Mahmud', 'محمود'], ['Mustafa|Mostafa', 'مصطفى'],
    ['Ali', 'علي'], ['Omar|Umar', 'عمر'], ['Othman|Osman|Usman|Uthman', 'عثمان'],
    ['Abdullah|Abdulla|Abdallah', 'عبدالله'], ['Abdulrahman|Abdelrahman|Abdurrahman|Abdulrehman', 'عبدالرحمن'],
    ['Abdulaziz|Abdelaziz', 'عبدالعزيز'], ['Abdulkarim|Abdulkareem', 'عبدالكريم'], ['Abdullatif', 'عبداللطيف'],
    ['Abdulhamid|Abdulhameed', 'عبدالحميد'], ['Abdulmajid|Abdulmajeed', 'عبدالمجيد'], ['Abdulwahab', 'عبدالوهاب'],
    ['Abdulrahim|Abdulraheem', 'عبدالرحيم'], ['Abdulsalam|Abdussalam', 'عبدالسلام'], ['Abdulqadir|Abdulkader', 'عبدالقادر'],
    ['Khalid|Khaled', 'خالد'], ['Khalifa|Khalifah', 'خليفة'], ['Hamad', 'حمد'], ['Hamed|Hamid', 'حامد'],
    ['Hamdan', 'حمدان'], ['Hamza|Hamzah', 'حمزة'], ['Hassan|Hasan', 'حسن'], ['Hussein|Hussain|Husain|Hossain|Husein', 'حسين'],
    ['Saeed|Saed|Said', 'سعيد'], ['Saif|Sayf|Saiff', 'سيف'], ['Sultan', 'سلطان'], ['Rashid|Rashed', 'راشد'],
    ['Zayed|Zayid', 'زايد'], ['Zaid|Zayd', 'زيد'], ['Nahyan', 'نهيان'], ['Mansour|Mansoor|Mansur', 'منصور'],
    ['Majid|Majed', 'ماجد'], ['Maktoum', 'مكتوم'], ['Mubarak', 'مبارك'], ['Obaid|Obeid|Ubaid', 'عبيد'],
    ['Salem', 'سالم'], ['Salim|Saleem', 'سليم'], ['Salman', 'سلمان'], ['Suhail|Sohail', 'سهيل'],
    ['Faisal|Faysal', 'فيصل'], ['Fahad|Fahd', 'فهد'], ['Nasser|Naser|Nasir', 'ناصر'], ['Tariq|Tarek|Tareq|Tarik', 'طارق'],
    ['Yousef|Yousuf|Yusuf|Youssef|Yousif|Yusef', 'يوسف'], ['Ibrahim|Ebrahim', 'إبراهيم'], ['Ismail|Ismael', 'إسماعيل'],
    ['Bilal', 'بلال'], ['Yasir|Yasser|Yaser', 'ياسر'], ['Jassim|Jasim|Jasem', 'جاسم'], ['Jamal', 'جمال'],
    ['Adel|Adil', 'عادل'], ['Amir|Ameer', 'أمير'], ['Anas', 'أنس'], ['Ayman', 'أيمن'], ['Badr|Bader', 'بدر'],
    ['Essa|Eisa|Isa|Issa', 'عيسى'], ['Musa|Mousa|Moosa', 'موسى'], ['Haroon|Harun|Haroun', 'هارون'], ['Idris', 'إدريس'],
    ['Imran', 'عمران'], ['Irfan', 'عرفان'], ['Kareem|Karim', 'كريم'], ['Marwan', 'مروان'], ['Mohsin|Muhsin', 'محسن'],
    ['Nawaf', 'نواف'], ['Rayan|Rayyan', 'ريان'], ['Saad', 'سعد'], ['Sami|Samy', 'سامي'], ['Tamim|Tameem', 'تميم'],
    ['Waleed|Walid', 'وليد'], ['Ziad|Ziyad', 'زياد'], ['Hazza|Hazaa', 'هزاع'], ['Humaid', 'حميد'], ['Ghanim|Ghanem', 'غانم'],
    ['Juma|Jumaa|Jumah', 'جمعة'], ['Khamis', 'خميس'], ['Ashraf', 'أشرف'], ['Akram', 'أكرم'], ['Arif|Aref', 'عارف'],
    ['Asif', 'آصف'], ['Aziz', 'عزيز'], ['Farhan', 'فرحان'], ['Farooq|Farouk|Faruq', 'فاروق'], ['Hadi', 'هادي'],
    ['Hashim|Hashem', 'هاشم'], ['Jaber|Jabir', 'جابر'], ['Kamal', 'كمال'], ['Mahdi', 'مهدي'], ['Nadeem|Nadim', 'نديم'],
    ['Qasim|Qasem|Kasim', 'قاسم'], ['Rafiq|Rafeeq', 'رفيق'], ['Rizwan', 'رضوان'], ['Sajid', 'ساجد'], ['Shahid', 'شاهد'],
    ['Shakir|Shaker', 'شاكر'], ['Sharif|Shareef', 'شريف'], ['Talal', 'طلال'], ['Osama|Usama', 'أسامة'], ['Wael|Wail', 'وائل'],
    ['Younis|Yunus|Younes', 'يونس'], ['Zain|Zayn', 'زين'], ['Zubair|Zubayr', 'زبير'], ['Nabil|Nabeel', 'نبيل'],
    ['Noah', 'نوح'], ['Adam', 'آدم'], ['Ilyas|Elias', 'إلياس'], ['Rahim|Raheem', 'رحيم'], ['Rahman', 'رحمن'],
    ['Daniel', 'دانيال'], ['Robin', 'روبن'], ['John', 'جون'], ['James', 'جيمس'], ['George', 'جورج'], ['David', 'ديفيد'],
    ['Michael', 'مايكل'], ['Thomas', 'توماس'], ['Joseph', 'جوزيف'], ['Peter', 'بيتر'], ['Paul', 'بول'], ['Mark', 'مارك'],
    // women
    ['Fatima|Fatma|Fatimah', 'فاطمة'], ['Aisha|Ayesha|Aysha|Aishah', 'عائشة'], ['Maryam|Mariam|Maryum', 'مريم'],
    ['Noura|Noora|Nora|Nourah', 'نورة'], ['Shamma', 'شما'], ['Hessa|Hissa', 'حصة'], ['Latifa|Latifah', 'لطيفة'],
    ['Moza|Mouza', 'موزة'], ['Sara|Sarah', 'سارة'], ['Amna|Aamna', 'آمنة'], ['Amina|Aminah', 'أمينة'], ['Reem|Rim', 'ريم'],
    ['Hind', 'هند'], ['Huda|Hoda', 'هدى'], ['Khadija|Khadijah|Khadeeja', 'خديجة'], ['Zainab|Zaynab|Zeinab', 'زينب'],
    ['Layla|Laila|Leila', 'ليلى'], ['Lina|Leena', 'لينا'], ['Maha', 'مها'], ['Mona|Muna', 'منى'], ['Nada', 'ندى'],
    ['Salma', 'سلمى'], ['Shaikha|Sheikha', 'شيخة'], ['Asma|Asmaa', 'أسماء'], ['Dana', 'دانة'], ['Hanan', 'حنان'],
    ['Iman|Eman', 'إيمان'], ['Jawaher', 'جواهر'], ['Maitha', 'ميثاء'], ['Mahra', 'مهرة'], ['Rawda|Rawdha', 'روضة'],
    ['Shamsa', 'شمسة'], ['Wafa|Wafaa', 'وفاء'], ['Yasmin|Yasmeen', 'ياسمين'], ['Afra', 'عفراء'], ['Alyazia|Alyazyah', 'اليازية'],
    // family and tribe names (used after Al)
    ['Mazrouei|Mazrouie|Mazroui|Mazrooei', 'مزروعي'], ['Mansouri|Mansoori', 'منصوري'], ['Dhaheri', 'ظاهري'],
    ['Ameri', 'عامري'], ['Hameli', 'هاملي'], ['Kaabi', 'كعبي'], ['Ketbi', 'كتبي'], ['Shamsi', 'شامسي'],
    ['Nuaimi|Noaimi', 'نعيمي'], ['Suwaidi', 'سويدي'], ['Qubaisi', 'قبيسي'], ['Falasi', 'فلاسي'], ['Muhairi|Mheiri', 'مهيري'],
    ['Hosani', 'حوسني'], ['Blooshi|Balooshi|Bloushi', 'بلوشي'], ['Zaabi', 'زعابي'], ['Remeithi|Rumaithi', 'رميثي'],
    ['Mehairbi', 'محيربي'], ['Hashmi|Hashemi', 'هاشمي'], ['Shehhi', 'شحي'], ['Marzooqi', 'مرزوقي'], ['Junaibi', 'جنيبي'],
    ['Thani', 'ثاني'], ['Qasimi', 'قاسمي']
  ];
  // the part after Abdul / Abdel in two-word names, already with "al"
  var DIVINE = {
    rahman: 'الرحمن', rehman: 'الرحمن', rahim: 'الرحيم', raheem: 'الرحيم', aziz: 'العزيز', karim: 'الكريم',
    kareem: 'الكريم', latif: 'اللطيف', hamid: 'الحميد', hameed: 'الحميد', majid: 'المجيد', majeed: 'المجيد',
    wahab: 'الوهاب', razzaq: 'الرزاق', qadir: 'القادر', qader: 'القادر', kader: 'القادر', jabbar: 'الجبار',
    ghani: 'الغني', hakim: 'الحكيم', salam: 'السلام', hadi: 'الهادي', wahid: 'الواحد', khaliq: 'الخالق',
    rauf: 'الرؤوف', wadud: 'الودود', halim: 'الحليم', mannan: 'المنان', sattar: 'الستار', jalil: 'الجليل',
    basit: 'الباسط', nasser: 'الناصر', nasir: 'الناصر', malik: 'الملك', ilah: 'الإله'
  };
  // the same "al" families when people write the family as "Al X": these take آل, the others take ال
  var AAL = { nahyan: 1, maktoum: 1, thani: 1, nuaimi: 0 };

  var toAr = {}, toEn = {};
  LIST.forEach(function (row) {
    var names = row[0].split('|');
    names.forEach(function (n) { toAr[n.toLowerCase()] = row[1]; });
    if (!toEn[row[1]]) toEn[row[1]] = names[0];
  });
  Object.keys(DIVINE).forEach(function (k) {
    if (!toEn[DIVINE[k]]) toEn[DIVINE[k]] = 'al ' + k.charAt(0).toUpperCase() + k.slice(1);
  });

  // ---------- English letters to Arabic letters ----------
  var PAIRS = { sh: 'ش', kh: 'خ', gh: 'غ', th: 'ث', dh: 'ذ', ch: 'تش', ph: 'ف', ck: 'ك', zh: 'ج', aa: 'ا', ee: 'ي', ii: 'ي', oo: 'و', ou: 'و', uu: 'و', ei: 'ي', ey: 'ي' };
  var ONE = { b: 'ب', d: 'د', f: 'ف', h: 'ه', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و', x: 'كس', z: 'ز' };
  function spellAr(word) {
    var w = word.toLowerCase().replace(/[^a-z]/g, '').replace(/([bcdfgjklmnpqrstvwxz])\1+/g, '$1');
    if (!w) return '';
    w = w.replace(/([aeiou])h$/, '$1');              // a final h after a vowel is not heard: Hannah, Micah
    var out = '', i = 0, n = w.length;
    while (i < n) {
      var c = w[i], two = w.substr(i, 2), start = i === 0, end = i === n - 1;
      if ((two === 'ai' || two === 'ay') && i + 2 <= n) { out += start ? 'اي' : 'ي'; i += 2; continue; }
      if (PAIRS[two]) { out += (start && 'aeiou'.indexOf(c) >= 0 ? 'ا' : '') + PAIRS[two]; i += 2; continue; }
      if (c === 'a') out += start ? 'أ' : 'ا';
      else if (c === 'e') out += start ? 'إ' : '';     // e inside or at the end of a name is usually short or silent
      else if (c === 'i') out += start ? 'إ' : 'ي';
      else if (c === 'o' || c === 'u') out += start ? 'أو' : 'و';
      else if (c === 'y') out += 'ي';
      else if (c === 'c') out += /[eiy]/.test(w[i + 1] || '') ? 'س' : 'ك';
      else if (c === 'g') out += /[eiy]/.test(w[i + 1] || '') ? 'ج' : 'غ';
      else out += ONE[c] || '';
      i += 1;
      if (end) break;
    }
    return out.replace(/([اوي])\1+/g, '$1');
  }
  function wordAr(w) { return toAr[w.toLowerCase().replace(/[^a-z]/g, '')] || spellAr(w); }

  function toArabic(name) {
    var words = String(name || '').trim().replace(/[-_]+/g, ' ').split(/\s+/).filter(Boolean);
    var out = [], i = 0;
    while (i < words.length) {
      var w = words[i], lw = w.toLowerCase().replace(/[^a-z']/g, '').replace(/'/g, '');
      var next = words[i + 1], ln = next ? next.toLowerCase().replace(/[^a-z]/g, '') : '';
      if (HAS_AR.test(w)) { out.push(w); i += 1; continue; }
      if ((lw === 'al' || lw === 'el') && next) {
        var fam = wordAr(next);
        out.push(AAL[ln] === 1 || !/[iy]$/.test(ln) ? 'آل ' + fam : 'ال' + fam);
        i += 2; continue;
      }
      if (/^(abdul|abdel|abdal|abd)$/.test(lw) && next) {
        out.push('عبد' + (DIVINE[ln] || 'ال' + wordAr(next)));
        i += 2; continue;
      }
      var glued = /^(abdul|abdel|abdal)([a-z]{3,})$/.exec(lw);
      if (!toAr[lw] && glued && DIVINE[glued[2]]) { out.push('عبد' + DIVINE[glued[2]]); i += 1; continue; }
      if (lw === 'bin' || lw === 'ben') out.push('بن');
      else if (lw === 'bint') out.push('بنت');
      else if (lw === 'ibn') out.push('ابن');
      else if (lw === 'abu' || lw === 'abou') out.push('أبو');
      else if (lw === 'umm' || lw === 'um') out.push('أم');
      else out.push(wordAr(w));
      i += 1;
    }
    return out.filter(Boolean).join(' ');
  }

  // ---------- Arabic letters to English letters ----------
  var CONS = { 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'dh', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h' };
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function spellEn(word) {
    var w = word.replace(/[ً-ْـ]/g, ''), out = '', prevCons = false;
    for (var i = 0; i < w.length; i++) {
      var c = w[i], start = i === 0, piece = '', isCons = false;
      if (CONS[c]) { piece = CONS[c]; isCons = true; }
      else if ('اأإآى'.indexOf(c) >= 0) piece = c === 'إ' ? 'i' : 'a';
      else if (c === 'ة') piece = 'a';
      else if (c === 'ع') piece = start ? 'a' : (prevCons ? 'a' : '');
      else if (c === 'و') { if (start || !prevCons) { piece = 'w'; isCons = true; } else piece = 'oo'; }
      else if (c === 'ي') { if (start || !prevCons) { piece = 'y'; isCons = true; } else piece = 'ee'; }
      else continue;   // hamza and other marks
      if (isCons && prevCons) out += 'a';
      out += piece;
      prevCons = isCons;
    }
    return cap(out);
  }
  function wordEn(w) {
    if (toEn[w]) return toEn[w];
    if (w.indexOf('ال') === 0 && w.length > 3) {
      var rest = w.slice(2);
      return 'Al ' + (toEn[rest] || spellEn(rest));
    }
    return spellEn(w);
  }
  function toLatin(name) {
    var words = String(name || '').trim().split(/\s+/).filter(Boolean), out = [], i = 0;
    while (i < words.length) {
      var w = words[i];
      if (!HAS_AR.test(w)) out.push(w);
      else if (w === 'آل') out.push('Al');
      else if (w === 'بن') out.push('bin');
      else if (w === 'بنت') out.push('bint');
      else if (w === 'ابن') out.push('ibn');
      else if (w === 'أبو' || w === 'ابو') out.push('Abu');
      else if (w === 'أم' || w === 'ام') out.push('Umm');
      else if (w === 'عبد' && words[i + 1]) { out.push('Abdul' + wordEn(words[i + 1]).replace(/^al /i, '').toLowerCase()); i += 1; }
      else if (w.indexOf('عبد') === 0 && w.length > 3 && !toEn[w]) out.push('Abdul' + wordEn(w.slice(3)).replace(/^al /i, '').toLowerCase());
      else out.push(wordEn(w));
      i += 1;
    }
    return out.join(' ').replace(/\s+/g, ' ');
  }

  window.DDNames = {
    toArabic: toArabic,
    toLatin: toLatin,
    hasArabic: function (s) { return HAS_AR.test(String(s || '')); },
    hasLatin: function (s) { return HAS_LAT.test(String(s || '')); }
  };
})();

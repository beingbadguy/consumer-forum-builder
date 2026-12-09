/**
 * Hinglish to Hindi Transliteration and English to Hindi Translation Engine
 *
 * Provides:
 * 1. Synchronous & asynchronous Hinglish-to-Devanagari transliteration.
 * 2. High-accuracy dictionary of common Indian names, legal & daily vocabulary.
 * 3. Algorithmic Indic syllabic phonetic engine for unseen words with zero mixed characters.
 * 4. Google Input Tools API integration (client & Next.js server proxy) with caching.
 * 5. English sentence detection and translation into Hindi.
 * 6. Protection of numbers, currencies, emails, URLs, dates, and identifiers.
 */

// In-memory cache for fast, instant lookups
export const TRANSLIT_CACHE = new Map<string, string>();
export const SUGGESTIONS_CACHE = new Map<string, string[]>();
export const TRANSLATE_CACHE = new Map<string, string>();

/**
 * Genuine English words that should be preserved in English on Space
 * (while still offering Devanagari transliteration in the suggestion dropdown).
 */
export const COMMON_ENGLISH_WORDS = new Set<string>([
  'app', 'apple', 'product', 'products', 'details', 'detail', 'portal', 'consumer', 'name', 'names',
  'bank', 'banking', 'insurance', 'policy', 'policies', 'company', 'companies', 'service', 'services',
  'refund', 'claim', 'claims', 'order', 'orders', 'delivery', 'delivered', 'mobile', 'phone', 'email',
  'address', 'district', 'state', 'court', 'case', 'cases', 'number', 'numbers', 'date', 'dates',
  'amount', 'amounts', 'bill', 'bills', 'invoice', 'invoices', 'receipt', 'receipts', 'warranty',
  'guarantee', 'defective', 'defect', 'damaged', 'damage', 'broken', 'manager', 'director', 'branch',
  'office', 'online', 'offline', 'website', 'account', 'accounts', 'payment', 'payments', 'card',
  'cards', 'credit', 'debit', 'upi', 'transaction', 'transactions', 'hospital', 'doctor', 'medical',
  'medicine', 'report', 'reports', 'school', 'college', 'university', 'flight', 'ticket', 'tickets',
  'hotel', 'train', 'bus', 'vehicle', 'car', 'bike', 'scooter', 'flat', 'house', 'plot', 'builder',
  'project', 'agreement', 'contract', 'document', 'documents', 'letter', 'letters', 'notice', 'notices',
  'reply', 'support', 'customer', 'customers', 'help', 'status', 'active', 'draft', 'submit', 'submitted',
  'update', 'updated', 'delete', 'edit', 'save', 'saved', 'print', 'download', 'upload', 'file', 'files',
  'filed', 'filing', 'folder', 'pdf', 'word', 'doc', 'docx', 'page', 'pages', 'index', 'annexure',
  'complaint', 'complaints', 'complainant', 'opposite', 'party', 'parties', 'affidavit', 'prayer',
  'compensation', 'interest', 'litigation', 'pending', 'forum', 'commission', 'national', 'police',
  'station', 'post', 'verification', 'section', 'sections', 'act', 'rule', 'rules', 'appeal', 'review',
  'revision', 'judgment', 'possession', 'delay', 'check', 'cheque', 'cash', 'cashback', 'emi', 'loan',
  'rate', 'tax', 'gst', 'total', 'price', 'cost', 'value', 'discount', 'offer', 'balance', 'recharge',
  'plan', 'plans', 'sim', 'network', 'internet', 'wifi', 'router', 'laptop', 'computer', 'desktop',
  'screen', 'display', 'battery', 'charger', 'camera', 'tv', 'television', 'fridge', 'refrigerator',
  'washing', 'machine', 'microwave', 'air', 'conditioner', 'ac', 'fan', 'cooler', 'furniture', 'sofa',
  'table', 'chair', 'bed', 'mattress', 'watch', 'shoes', 'clothes', 'shirt', 'book', 'books', 'bag',
  'software', 'hardware', 'system', 'server', 'data', 'login', 'logout', 'password', 'user', 'users',
  'admin', 'profile', 'settings', 'dashboard', 'form', 'forms', 'step', 'steps', 'list', 'table',
  'row', 'column', 'button', 'click', 'select', 'option', 'options', 'search', 'filter', 'sort',
  'hello', 'hi', 'hey', 'good', 'morning', 'afternoon', 'evening', 'night', 'thank', 'thanks',
  'sorry', 'please', 'yes', 'ok', 'okay', 'fine', 'great', 'best', 'better', 'good', 'bad', 'new',
  'old', 'first', 'second', 'third', 'last', 'next', 'previous', 'back', 'open', 'close', 'start',
  'stop', 'verify', 'verified', 'confirm', 'confirmed', 'cancel', 'cancelled', 'reject', 'rejected',
  'approve', 'approved', 'error', 'errors', 'issue', 'issues', 'problem', 'problems', 'solution',
  'today', 'tomorrow', 'yesterday', 'week', 'month', 'year', 'day', 'time', 'hour', 'minute',
  'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october',
  'november', 'december', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'india', 'indian', 'government', 'ministry', 'department', 'limited', 'ltd', 'pvt', 'private',
  'public', 'corp', 'corporation', 'enterprises', 'solutions', 'technologies', 'tech', 'digital',
  'india', 'global', 'international', 'express', 'store', 'shop', 'mall', 'market', 'mart',
  'amazon', 'flipkart', 'myntra', 'swiggy', 'zomato', 'uber', 'ola', 'paytm', 'phonepe', 'gpay',
  'google', 'microsoft', 'samsung', 'sony', 'lg', 'whirlpool', 'dell', 'hp', 'lenovo', 'asus',
  'realme', 'xiaomi', 'redmi', 'oneplus', 'vivo', 'oppo', 'nokia', 'motorola', 'honda', 'hyundai',
  'maruti', 'suzuki', 'tata', 'mahindra', 'toyota', 'kia', 'hero', 'bajaj', 'tvs', 'royal', 'enfield',
  'hdfc', 'icici', 'sbi', 'axis', 'kotak', 'pnb', 'lic', 'bajaj', 'max', 'star', 'apollo',
  'code', 'pin', 'pincode', 'otp', 'id', 'reference', 'ref', 'serial', 'model', 'brand', 'type',
  'category', 'status', 'remark', 'remarks', 'note', 'notes', 'summary', 'description', 'title',
  'subject', 'body', 'content', 'text', 'message', 'info', 'information', 'record', 'records',
  'copy', 'original', 'duplicate', 'photo', 'image', 'video', 'audio', 'link', 'url', 'app',
  'application', 'request', 'response', 'feedback', 'rating', 'star', 'stars', 'quality', 'quantity',
  'size', 'color', 'colour', 'weight', 'box', 'package', 'packaging', 'parcel', 'courier', 'tracking',
  'return', 'exchange', 'replace', 'replacement', 'repair', 'servicing', 'warranty', 'expire', 'expired',
  'valid', 'invalid', 'true', 'false', 'none', 'null', 'na', 'test', 'demo', 'sample', 'example',
  'and', 'the', 'for', 'with', 'from', 'that', 'this', 'these', 'those', 'have', 'has', 'had',
  'will', 'would', 'should', 'could', 'can', 'not', 'but', 'what', 'when', 'where', 'which', 'who',
  'why', 'how', 'all', 'any', 'some', 'many', 'more', 'most', 'very', 'also', 'only', 'just',
  'about', 'after', 'before', 'between', 'under', 'over', 'into', 'onto', 'upon', 'through',
  'during', 'without', 'within', 'against', 'among', 'around', 'because', 'since', 'while',
  'want', 'need', 'like', 'make', 'made', 'give', 'gave', 'given', 'take', 'took', 'taken',
  'come', 'came', 'know', 'knew', 'known', 'think', 'thought', 'look', 'want', 'use', 'used',
  'find', 'found', 'tell', 'told', 'ask', 'asked', 'work', 'worked', 'seem', 'feel', 'try', 'tried',
  'leave', 'left', 'call', 'called', 'keep', 'kept', 'let', 'begin', 'show', 'hear', 'play', 'run',
  'move', 'live', 'believe', 'bring', 'happen', 'write', 'provide', 'sit', 'stand', 'lose', 'lost',
  'pay', 'paid', 'meet', 'include', 'continue', 'set', 'learn', 'change', 'lead', 'understand',
  'watch', 'follow', 'create', 'speak', 'read', 'allow', 'add', 'spend', 'grow', 'win', 'offer',
  'remember', 'love', 'consider', 'appear', 'buy', 'bought', 'wait', 'serve', 'send', 'sent',
  'expect', 'build', 'stay', 'fall', 'cut', 'reach', 'kill', 'remain', 'suggest', 'raise', 'pass',
  'sell', 'sold', 'require', 'decide', 'pull', 'break', 'receive', 'received',
]);

/**
 * Phonetic Devanagari transliterations for genuine English words
 * (offered as secondary options in dropdown when user wants Hindi script for an English word)
 */
const ENGLISH_WORD_TRANSLIT: Record<string, string[]> = {
  'app': ['ऐप', 'एप'],
  'apple': ['एप्पल', 'ऐप्पल'],
  'name': ['नेम'],
  'product': ['प्रोडक्ट'],
  'products': ['प्रोडक्ट्स'],
  'details': ['डिटेल्स'],
  'detail': ['डिटेल'],
  'portal': ['पोर्टल'],
  'consumer': ['कंज्यूमर'],
  'mitra': ['मित्र', 'मित्रा'],
  'bank': ['बैंक'],
  'insurance': ['इंश्योरेंस'],
  'policy': ['पॉलिसी'],
  'company': ['कंपनी'],
  'service': ['सर्विस'],
  'refund': ['रिफंड'],
  'claim': ['क्लेम'],
  'order': ['ऑर्डर'],
  'delivery': ['डिलीवरी'],
  'mobile': ['मोबाइल'],
  'email': ['ईमेल'],
  'address': ['एड्रेस'],
  'district': ['डिस्ट्रिक्ट'],
  'state': ['स्टेट'],
  'court': ['कोर्ट'],
  'case': ['केस'],
  'number': ['नंबर'],
  'date': ['डेट'],
  'amount': ['अमाउंट'],
  'bill': ['बिल'],
  'invoice': ['इनवॉइस'],
  'receipt': ['रसीद', 'रिसीट'],
  'warranty': ['वारंटी'],
  'guarantee': ['गारंटी'],
  'manager': ['मैनेजर'],
  'branch': ['ब्रांच'],
  'office': ['ऑफिस'],
  'online': ['ऑनलाइन'],
  'website': ['वेबसाइट'],
  'account': ['अकाउंट'],
  'payment': ['पेमेंट'],
  'card': ['कार्ड'],
  'hospital': ['हॉस्पिटल'],
  'doctor': ['डॉक्टर'],
  'report': ['रिपोर्ट'],
  'notice': ['नोटिस'],
  'document': ['डॉक्यूमेंट'],
  'documents': ['डॉक्यूमेंट्स'],
  'complaint': ['कंप्लेंट'],
  'complainant': ['कंप्लेनेंट'],
  'affidavit': ['एफिडेविट'],
  'commission': ['कमीशन'],
  'forum': ['फ़ोरम'],
  'hdfc': ['एचडीएफसी'],
  'icici': ['आईसीआईसीआई'],
  'sbi': ['एसबीआई'],
};

/**
 * Common Hinglish to Hindi vocabulary dictionary
 * Includes pronouns, verbs, auxiliaries, common Indian names, legal terms,
 * and everyday conversational words.
 */
export const HINGLISH_DICTIONARY: Record<string, string> = {
  // Pronouns & Demonstratives
  'mera': 'मेरा',
  'meri': 'मेरी',
  'mere': 'मेरे',
  'tera': 'तेरा',
  'teri': 'तेरी',
  'tere': 'तेरे',
  'hum': 'हम',
  'hamara': 'हमारा',
  'hamari': 'हमारी',
  'hamare': 'हमारे',
  'humne': 'हमने',
  'maine': 'मैंने',
  'unhone': 'उन्होंने',
  'inhone': 'इन्होंने',
  'tumne': 'तुमने',
  'aapne': 'आपने',
  'unka': 'उनका',
  'unki': 'उनकी',
  'unke': 'उनके',
  'iska': 'इसका',
  'iski': 'इसकी',
  'iske': 'इसके',
  'aap': 'आप',
  'aapka': 'आपका',
  'aapki': 'आपकी',
  'aapke': 'आपके',
  'tum': 'तुम',
  'tumhara': 'तुम्हारा',
  'tumhari': 'तुम्हारी',
  'tumhare': 'तुम्हारे',
  'yeh': 'यह',
  'ye': 'यह',
  'voh': 'वह',
  'woh': 'वह',
  'wo': 'वह',
  'main': 'मैं',
  'mai': 'मैं',
  'mujhe': 'मुझे',
  'apni': 'अपनी',
  'apna': 'अपना',
  'apne': 'अपने',
  'kya': 'क्या',
  'kyun': 'क्यों',
  'kyu': 'क्यों',
  'kaise': 'कैसे',
  'kaha': 'कहाँ',
  'kahan': 'कहाँ',
  'kab': 'कब',
  'kaun': 'कौन',
  'kisko': 'किसको',
  'kiska': 'किसका',
  'kiski': 'किसकी',
  'kiske': 'किसके',
  'kise': 'किसे',

  // Auxiliaries & Verbs
  'hai': 'है',
  'hain': 'हैं',
  'ho': 'हो',
  'hoon': 'हूँ',
  'hu': 'हूँ',
  'hun': 'हूँ',
  'tha': 'था',
  'thi': 'थी',
  'the': 'थे',
  'raha': 'रहा',
  'rahi': 'रही',
  'rahe': 'रहे',
  'hoga': 'होगा',
  'hogi': 'होगी',
  'hoge': 'होंगे',
  'honge': 'होंगे',
  'karta': 'करता',
  'karti': 'करती',
  'karte': 'करते',
  'karna': 'करना',
  'karni': 'करनी',
  'karne': 'करने',
  'kar': 'कर',
  'kiya': 'किया',
  'kiye': 'किए',
  'ki': 'की',
  'diya': 'दिया',
  'diye': 'दिए',
  'dene': 'देने',
  'dena': 'देना',
  'deni': 'देनी',
  'liya': 'लिया',
  'liye': 'लिए',
  'lene': 'लेने',
  'lena': 'लेना',
  'gaya': 'गया',
  'gayi': 'गई',
  'gaye': 'गए',
  'ja': 'जा',
  'jana': 'जाना',
  'jani': 'जानी',
  'jane': 'जाने',
  'aana': 'आना',
  'aaya': 'आया',
  'aayi': 'आई',
  'aaye': 'आए',
  'paas': 'पास',
  'saath': 'साथ',
  'baad': 'बाद',
  'pehle': 'पहले',
  'pahle': 'पहले',
  'andar': 'अंदर',
  'bahar': 'बाहर',
  'upar': 'ऊपर',
  'niche': 'नीचे',
  'aage': 'आगे',
  'piche': 'पीछे',
  'bhi': 'भी',
  'hi': 'ही',
  'aur': 'और',
  'ya': 'या',
  'lekin': 'लेकिन',
  'parantu': 'परंतु',
  'magar': 'मगर',
  'par': 'पर',
  'se': 'से',
  'ko': 'को',
  'ka': 'का',
  'ke': 'के',
  'me': 'में',
  'mein': 'में',
  'ne': 'ने',
  'tak': 'तक',
  'abhi': 'अभी',
  'aaj': 'आज',
  'kal': 'कल',
  'nahi': 'नहीं',
  'nahin': 'नहीं',
  'na': 'ना',
  'mat': 'मत',
  'kuch': 'कुछ',
  'kuchh': 'कुछ',
  'sab': 'सब',
  'sabhi': 'सभी',
  'bahut': 'बहुत',
  'kam': 'कम',
  'zyada': 'ज़्यादा',
  'jyada': 'ज्यादा',
  'sirf': 'सिर्फ़',
  'keval': 'केवल',
  'kripya': 'कृपया',
  'kripaya': 'कृपया',
  'please': 'कृपया',
  'rehta': 'रहता',
  'rehti': 'रहती',
  'rehte': 'रहते',

  // Names (Standard Indian First Names & Surnames)
  'naam': 'नाम',
  'deepak': 'दीपक',
  'aman': 'अमन',
  'rahul': 'राहुल',
  'kumar': 'कुमार',
  'sharma': 'शर्मा',
  'rohit': 'रोहित',
  'priya': 'प्रिया',
  'amit': 'अमित',
  'singh': 'सिंह',
  'verma': 'वर्मा',
  'gupta': 'गुप्ता',
  'devi': 'देवी',
  'sunita': 'सुनीता',
  'ramesh': 'रमेश',
  'rajesh': 'राजेश',
  'anita': 'अनिता',
  'pooja': 'पूजा',
  'puja': 'पूजा',
  'neha': 'नेहा',
  'vikas': 'विकास',
  'vikash': 'विकास',
  'sanjay': 'संजय',
  'ajay': 'अजय',
  'vijay': 'विजय',
  'manoj': 'मनोज',
  'suresh': 'सुरेश',
  'dinesh': 'दिनेश',
  'anil': 'अनिल',
  'sunil': 'सुनील',
  'alok': 'आलोक',
  'ashok': 'अशोक',
  'mukesh': 'मुकेश',
  'pradeep': 'प्रदीप',
  'praveen': 'प्रवीण',
  'sandeep': 'संदीप',
  'santosh': 'संतोष',
  'kavita': 'कविता',
  'rekha': 'रेखा',
  'anuradha': 'अनुराधा',
  'arti': 'आरती',
  'aarti': 'आरती',
  'shivam': 'शिवम',
  'satyam': 'सत्यम',
  'ankit': 'अंकित',
  'abhishek': 'अभिषेक',
  'yadav': 'यादव',
  'pandey': 'पांडेय',
  'tiwari': 'तिवारी',
  'mishra': 'मिश्रा',
  'pathak': 'पाठक',
  'dubey': 'दुबे',
  'tripathi': 'त्रिपाठी',
  'shukla': 'शुक्ला',
  'chaturvedi': 'चतुर्वेदी',
  'chaudhary': 'चौधरी',
  'patel': 'पटेल',
  'shah': 'शाह',
  'mehta': 'मेहता',
  'jain': 'जैन',
  'agarwal': 'अग्रवाल',
  'aggarwal': 'अग्रवाल',
  'khan': 'खान',
  'ansari': 'अंसारी',
  'ali': 'अली',
  'sinha': 'सिन्हा',
  'thakur': 'ठाकुर',
  'singhania': 'सिंघानिया',
  'jha': 'झा',
  'shri': 'श्री',
  'shrimati': 'श्रीमती',
  'late': 'स्व.',

  // States & Major Cities
  'bihar': 'बिहार',
  'delhi': 'दिल्ली',
  'patna': 'पटना',
  'mumbai': 'मुंबई',
  'kolkata': 'कोलकाता',
  'lucknow': 'लखनऊ',
  'kanpur': 'कानपुर',
  'jaipur': 'जयपुर',
  'ranchi': 'राँची',
  'bhopal': 'भोपाल',
  'indore': 'इंदौर',
  'varanasi': 'वाराणसी',
  'noida': 'नोएडा',
  'ghaziabad': 'गाज़ियाबाद',
  'haryana': 'हरियाणा',
  'punjab': 'पंजाब',
  'rajasthan': 'राजस्थान',
  'gujarat': 'गुजरात',
  'maharashtra': 'महाराष्ट्र',
  'bengal': 'बंगाल',
  'odisha': 'ओडिशा',
  'uttar': 'उत्तर',
  'pradesh': 'प्रदेश',
  'madhya': 'मध्य',

  // Legal & Dispute Vocabulary (Phonetic Hinglish -> Hindi)
  'shikayat': 'शिकायत',
  'darj': 'दर्ज',
  'paisa': 'पैसा',
  'paise': 'पैसे',
  'wapas': 'वापस',
  'mila': 'मिला',
  'mile': 'मिले',
  'milna': 'मिलना',
  'mil': 'मिल',
  'kharid': 'खरीद',
  'kharida': 'खरीदा',
  'kharidi': 'खरीदी',
  'kharide': 'खरीदे',
  'becha': 'बेचा',
  'khareedna': 'खरीदना',
  'bikri': 'बिक्री',
  'samagri': 'सामग्री',
  'saman': 'सामान',
  'vastu': 'वस्तु',
  'seva': 'सेवा',
  'kami': 'कमी',
  'dhoka': 'धोखा',
  'dhokhadhadi': 'धोखाधड़ी',
  'dhokhadhari': 'धोखाधड़ी',
  'aayog': 'आयोग',
  'ayog': 'आयोग',
  'upbhokta': 'उपभोक्ता',
  'parivadi': 'परिवादी',
  'vipakshi': 'विपक्षी',
  'pakshakar': 'पक्षकार',
  'parivad': 'परिवाद',
  'patra': 'पत्र',
  'shapath': 'शपथ',
  'halfnama': 'हलफ़नामा',
  'prarthana': 'प्रार्थना',
  'anurodh': 'अनुरोध',
  'muavza': 'मुआवजा',
  'muavaja': 'मुआवजा',
  'shatipoorti': 'क्षतिपूर्ति',
  'kshatipurti': 'क्षतिपूर्ति',
  'dava': 'दावा',
  'rashi': 'राशि',
  'kul': 'कुल',
  'byaj': 'ब्याज',
  'dar': 'दर',
  'kharch': 'खर्च',
  'kharcha': 'खर्चा',
  'vyay': 'व्यय',
  'mukadma': 'मुकदमा',
  'mukadmebazi': 'मुकदमेबाजी',
  'nyay': 'न्याय',
  'nyayalaya': 'न्यायालय',
  'jila': 'जिला',
  'rajya': 'राज्य',
  'thana': 'थाना',
  'dakghar': 'डाकघर',
  'gram': 'ग्राम',
  'mohalla': 'मोहल्ला',
  'pata': 'पता',
  'karyalay': 'कार्यालय',
  'prabandhak': 'प्रबंधक',
  'shakha': 'शाखा',
  'adhivakta': 'अधिवक्ता',
  'vakeel': 'वकील',
  'vakil': 'वकील',
  'tareekh': 'तारीख',
  'tarikh': 'तारीख',
  'dinank': 'दिनांक',
  'saal': 'साल',
  'mahina': 'महीना',
  'din': 'दिन',
  'samay': 'समय',
  'bima': 'बीमा',
  'rasid': 'रसीद',
  'khata': 'खाता',
  'bhugtan': 'भुगतान',
  'wapsi': 'वापसी',
  'kharab': 'ख़राब',
  'tuta': 'टूटा',
  'doshpurna': 'दोषपूर्ण',
  'dawa': 'दवा',
  'ilaj': 'इलाज',
  'mritak': 'मृतक',
  'mrityu': 'मृत्यु',
  'praman': 'प्रमाण',
  'pramanpatra': 'प्रमाण पत्र',
  'dastavez': 'दस्तावेज़',
  'sanlagnak': 'संलग्नक',
  'suchi': 'सूची',
  'prishth': 'पृष्ठ',
  'sankhya': 'संख्या',
  'makan': 'मकान',
  'ghar': 'घर',
  'kabza': 'कब्ज़ा',
  'vilamb': 'विलंब',
  'der': 'देर',
  'samvedansheel': 'संवेदनशील',
  'manasik': 'मानसिक',
  'santap': 'संताप',
  'pratadna': 'प्रताड़ना',
  'sharirik': 'शारीरिक',
  'aarthik': 'आर्थिक',
  'hani': 'हानि',
  'nuksan': 'नुकसान',
  'satya': 'सत्य',
  'sahi': 'सही',
  'galat': 'गलत',
  'asaty': 'असत्य',
  'satyapan': 'सत्यापन',
  'adhikar': 'अधिकार',
  'kshetra': 'क्षेत्र',
  'dhara': 'धारा',
  'niyam': 'नियम',
  'adhiniyam': 'अधिनियम',
  'aadesh': 'आदेश',
  'faisla': 'फ़ैसला',
  'nirnay': 'निर्णय',
  'appeel': 'अपील',
  'koshish': 'कोशिश',
  'bataya': 'बताया',
  'bola': 'बोला',
  'likha': 'लिखा',
  'bheja': 'भेजा',
  'prapt': 'प्राप्त',
  'bhejna': 'भेजना',
  'maang': 'मांग',
  'manga': 'मांगा',
  'den': 'दें',
  'karein': 'करें',
  'kare': 'करे',
  'namaste': 'नमस्ते',
  'namaskar': 'नमस्कार',
  'dhanyawad': 'धन्यवाद',
  'dhanyavaad': 'धन्यवाद',
  'shukriya': 'शुक्रिया',
  'suprabhat': 'सुप्रभात',
  'swagat': 'स्वागत',
  'dil': 'दिल',
  'bharat': 'भारत',
  'sarkar': 'सरकार',
  'samasya': 'समस्या',
  'samadhan': 'समाधान',
  'jankari': 'जानकारी',
  'vivaran': 'विवरण',
  'tithi': 'तिथि',
  'sthan': 'स्थान',
  'mitra': 'मित्र',
  'kyon': 'क्यों',
  'kyonki': 'क्योंकि',
  'isliye': 'इसलिए',
  'jabki': 'जबकि',
  'tatha': 'तथा',
  'evam': 'एवं',
  'athva': 'अथवा',
  'dwara': 'द्वारा',
  'purn': 'पूर्ण',
  'uchit': 'उचित',
  'anuchit': 'अनुचित',
  'vyavahar': 'व्यवहार',
  'mananiya': 'माननीय',
  'mahoday': 'महोदय',
  'shriman': 'श्रीमान',
  'nivedan': 'निवेदन',
  'savinay': 'सविनय',
  'prastut': 'प्रस्तुत',
  'prati': 'प्रति',
  'pratilipi': 'प्रतिलिपि',
  'chhayaprati': 'छायाप्रति',
  'mool': 'मूल',
  'sakshya': 'साक्ष्य',
  'gawah': 'गवाह',
  'gawahi': 'गवाही',
};

// Remove English-only keys from transliteration dictionary if present
delete HINGLISH_DICTIONARY['please'];
delete HINGLISH_DICTIONARY['late'];

// Populate initial cache with dictionary values
for (const [k, v] of Object.entries(HINGLISH_DICTIONARY)) {
  TRANSLIT_CACHE.set(k.toLowerCase(), v);
}

/**
 * Phonetic syllabary mappings for robust Indic conversion
 */
const VOWEL_INITIAL: Record<string, string> = {
  'aa': 'आ', 'a': 'अ', 'ee': 'ई', 'i': 'इ', 'oo': 'ऊ', 'u': 'उ',
  'e': 'ए', 'ai': 'ऐ', 'o': 'ओ', 'au': 'औ', 'ri': 'ऋ',
};

const MATRA: Record<string, string> = {
  'aa': 'ा', 'a': '', 'ee': 'ी', 'i': 'ि', 'oo': 'ू', 'u': 'ु',
  'e': 'े', 'ai': 'ै', 'o': 'ो', 'au': 'ौ', 'ri': 'ृ',
};

const CONSONANTS: Record<string, string> = {
  'shh': 'ष', 'chh': 'छ',
  'kh': 'ख', 'gh': 'घ', 'ch': 'च', 'jh': 'झ',
  'th': 'थ', 'dh': 'ध', 'ph': 'फ', 'bh': 'भ',
  'sh': 'श', 'thh': 'ठ', 'dhh': 'ढ',
  'k': 'क', 'g': 'ग', 'c': 'क',
  'j': 'ज', 'z': 'ज़', 'f': 'फ़',
  't': 'त', 'd': 'द', 'n': 'न',
  'p': 'प', 'b': 'ब', 'm': 'म',
  'y': 'य', 'r': 'र', 'l': 'ल',
  'v': 'व', 'w': 'व', 's': 'स', 'h': 'ह',
  'q': 'क़', 'x': 'क्स',
};

/**
 * Ensures that no output word contains mixed Devanagari and Latin characters.
 * E.g., prevents outputs like 'अंaन', 'दीpक', or 'कुmar'.
 */
export function cleanMixedScript(text: string): string {
  if (!text) return '';
  // Check if text has both Devanagari (\u0900-\u097F) and Latin ([a-zA-Z])
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const hasLatin = /[a-zA-Z]/.test(text);

  if (hasDevanagari && hasLatin) {
    // Strip isolated leftover single Latin characters inside Hindi words
    return text.replace(/([\u0900-\u097F]+)[a-zA-Z]+([\u0900-\u097F]*)/g, '$1$2')
               .replace(/[a-zA-Z]+([\u0900-\u097F]+)/g, '$1');
  }
  return text;
}

/**
 * Converts a single Hinglish phonetic word into clean Devanagari
 * using Indic syllabic parsing with matras, halant, and zero leftover ASCII characters.
 */
export function phoneticTransliterateWord(word: string): string {
  if (!word) return '';

  const lower = word.toLowerCase();
  if (TRANSLIT_CACHE.has(lower)) {
    return TRANSLIT_CACHE.get(lower)!;
  }

  // Preserve numerical and special strings
  if (/^[0-9]+$/.test(lower)) return lower;
  if (/^[^a-z]+$/.test(lower)) return lower;

  let result = '';
  let i = 0;
  const len = lower.length;

  while (i < len) {
    const isInitial = (i === 0);

    if (isInitial) {
      // Check 2-letter vowel, then 1-letter vowel
      const v2 = lower.slice(i, i + 2);
      const v1 = lower.slice(i, i + 1);

      if (VOWEL_INITIAL[v2]) {
        result += VOWEL_INITIAL[v2];
        i += 2;
        continue;
      }
      if (VOWEL_INITIAL[v1]) {
        result += VOWEL_INITIAL[v1];
        i += 1;
        continue;
      }
    }

    // Match consonant (3-char, 2-char, 1-char)
    let cons = '';
    let consLen = 0;

    const c3 = lower.slice(i, i + 3);
    const c2 = lower.slice(i, i + 2);
    const c1 = lower.slice(i, i + 1);

    if (CONSONANTS[c3]) {
      cons = CONSONANTS[c3];
      consLen = 3;
    } else if (CONSONANTS[c2]) {
      cons = CONSONANTS[c2];
      consLen = 2;
    } else if (CONSONANTS[c1]) {
      cons = CONSONANTS[c1];
      consLen = 1;
    }

    if (cons) {
      result += cons;
      i += consLen;

      // Look ahead for matra
      if (i < len) {
        const vm2 = lower.slice(i, i + 2);
        const vm1 = lower.slice(i, i + 1);

        if (MATRA[vm2] !== undefined) {
          result += MATRA[vm2];
          i += 2;
        } else if (MATRA[vm1] !== undefined) {
          if (vm1 === 'a') {
            if (i === len - 1 && len > 3) {
              result += 'ा';
            }
            i += 1;
          } else {
            result += MATRA[vm1];
            i += 1;
          }
        } else if (lower[i] >= 'a' && lower[i] <= 'z') {
          // Next is another consonant -> halant conjunct
          result += '्';
        }
      }
      continue;
    }

    // Middle vowel
    const v2 = lower.slice(i, i + 2);
    const v1 = lower.slice(i, i + 1);
    if (MATRA[v2] !== undefined) {
      result += MATRA[v2];
      i += 2;
      continue;
    }
    if (MATRA[v1] !== undefined) {
      result += MATRA[v1];
      i += 1;
      continue;
    }

    // Advance without appending raw Latin character!
    i++;
  }

  // Remove dangling halant
  if (result.endsWith('्')) {
    result = result.slice(0, -1);
  }

  // Only cache if pure Devanagari
  if (result && !/[a-zA-Z]/.test(result)) {
    TRANSLIT_CACHE.set(lower, result);
  }

  return cleanMixedScript(result);
}

const SINGLE_CHAR_SUGGESTIONS: Record<string, string[]> = {
  a: ['अ', 'आ', 'ए'],
  b: ['ब', 'भ', 'बी', 'बा', 'बे'],
  c: ['क', 'च', 'स', 'सी'],
  d: ['द', 'ड', 'दी', 'डी', 'दे', 'दो'],
  e: ['ए', 'ई', 'इ'],
  f: ['फ़', 'फ', 'एफ'],
  g: ['ग', 'घ', 'जी', 'गा', 'गे'],
  h: ['ह', 'है', 'हैं', 'ही', 'हो', 'एच'],
  i: ['इ', 'ई', 'आई'],
  j: ['ज', 'झ', 'जी', 'जे', 'जा'],
  k: ['क', 'के', 'की', 'का', 'को', 'ख'],
  l: ['ल', 'ला', 'ली', 'ले', 'एल'],
  m: ['म', 'मैं', 'में', 'मे', 'मा', 'एम'],
  n: ['न', 'ने', 'ना', 'नी', 'नो', 'एन'],
  o: ['ओ', 'औ'],
  p: ['प', 'फ', 'पा', 'पी', 'पे'],
  q: ['क़', 'क', 'क्यू'],
  r: ['र', 'रा', 'री', 'रे', 'आर'],
  s: ['स', 'से', 'सा', 'सी', 'श', 'एस'],
  t: ['त', 'ट', 'तो', 'ता', 'ती', 'टी'],
  u: ['उ', 'ऊ', 'यू'],
  v: ['व', 'वी', 'वा', 'वे'],
  w: ['व', 'वा', 'वे', 'डब्ल्यू'],
  x: ['एक्स', 'क्स'],
  y: ['य', 'या', 'ये', 'वाई'],
  z: ['ज़', 'ज', 'ज़ेड'],
};

const SHORT_SYLLABLE_SUGGESTIONS: Record<string, string[]> = {
  di: ['दि', 'दी', 'डि', 'डी'],
  da: ['दा', 'द', 'डा', 'ड'],
  de: ['दे', 'डे'],
  do: ['दो', 'डो'],
  du: ['दु', 'दू', 'डु', 'डू'],
  ti: ['ति', 'ती', 'टि', 'टी'],
  ta: ['ता', 'त', 'टा', 'ट'],
  te: ['ते', 'टे'],
  to: ['तो', 'टो'],
  tu: ['तु', 'तू', 'टु', 'टू'],
  ki: ['की', 'कि'],
  ka: ['का', 'क'],
  ke: ['के'],
  ko: ['को'],
  ku: ['कु', 'कू'],
  si: ['सि', 'सी', 'शि', 'शी'],
  sa: ['सा', 'स', 'शा'],
  se: ['से', 'शे'],
  so: ['सो', 'शो'],
  su: ['सु', 'सू', 'शु'],
  ri: ['रि', 'री', 'ऋ'],
  ra: ['रा', 'र'],
  re: ['रे'],
  ro: ['रो'],
  ru: ['रु', 'रू'],
  ni: ['नि', 'नी', 'णि', 'णी'],
  na: ['ना', 'न'],
  ne: ['ने'],
  no: ['नो'],
  nu: ['नु', 'नू'],
  mi: ['मि', 'मी'],
  ma: ['मा', 'म'],
  me: ['में', 'मे'],
  mo: ['मो'],
  mu: ['मु', 'मू'],
  pi: ['पि', 'पी'],
  pa: ['पा', 'प'],
  pe: ['पे'],
  po: ['पो'],
  pu: ['पु', 'पू'],
  bi: ['बि', 'बी'],
  ba: ['बा', 'ब'],
  be: ['बे'],
  bo: ['बो'],
  bu: ['बु', 'बू'],
  ji: ['जी', 'जि'],
  ja: ['जा', 'ज'],
  je: ['जे'],
  jo: ['जो'],
  ju: ['जु', 'जू'],
  vi: ['वि', 'वी'],
  va: ['वा', 'व'],
  ve: ['वे'],
  vo: ['वो'],
  hi: ['ही', 'हि'],
  ha: ['हा', 'ह'],
  he: ['हे'],
  ho: ['हो'],
  hu: ['हु', 'हू'],
  ga: ['गा', 'ग'],
  gi: ['गि', 'गी'],
  ge: ['गे'],
  go: ['गो'],
  gu: ['गु', 'गू'],
  la: ['ला', 'ल'],
  li: ['लि', 'ली'],
  le: ['ले'],
  lo: ['लो'],
  lu: ['लु', 'लू'],
  cha: ['चा', 'च'],
  chi: ['चि', 'ची'],
  sha: ['शा', 'श'],
  shi: ['शि', 'शी'],
  tha: ['था', 'थ', 'ठा'],
  thi: ['थी', 'थि', 'ठी'],
  dha: ['धा', 'ध', 'ढा'],
  dhi: ['धि', 'धी'],
  kha: ['खा', 'ख'],
  khi: ['खि', 'खी'],
  bha: ['भा', 'भ'],
  bhi: ['भी', 'भि'],
  pha: ['फा', 'फ'],
  phi: ['फि', 'फी'],
};

const HINGLISH_MULTI_SUGGESTIONS: Record<string, string[]> = {
  dil: ['दिल', 'डील', 'डिल'],
  din: ['दिन', 'दीन'],
  namaste: ['नमस्ते', 'नमस्त'],
  namaskar: ['नमस्कार'],
  hai: ['है', 'हैं', 'हाय'],
  hain: ['हैं', 'है'],
  main: ['मैं', 'में', 'मेन'],
  mein: ['में', 'मैं'],
  me: ['में', 'मे', 'मी'],
  ka: ['का', 'क'],
  ki: ['की', 'कि'],
  ke: ['के'],
  ko: ['को'],
  se: ['से'],
  par: ['पर', 'पार'],
  aur: ['और'],
  nahi: ['नहीं', 'नही'],
  nahin: ['नहीं', 'नहिन'],
  kya: ['क्या'],
  kyun: ['क्यों', 'क्यूं'],
  kyu: ['क्यूं', 'क्यों'],
  aap: ['आप'],
  mera: ['मेरा'],
  meri: ['मेरी'],
  mere: ['मेरे'],
  hum: ['हम'],
  tum: ['तुम'],
  yeh: ['यह', 'ये'],
  ye: ['ये', 'यह'],
  woh: ['वह', 'वो'],
  wo: ['वो', 'वह'],
  kal: ['कल', 'काल'],
  aaj: ['आज'],
  abhi: ['अभी'],
  naam: ['नाम'],
  kaam: ['काम'],
  paisa: ['पैसा'],
  paise: ['पैसे'],
  bima: ['बीमा'],
  dava: ['दावा', 'दवा'],
  dawa: ['दवा', 'दावा'],
  jila: ['जिला'],
  rajya: ['राज्य'],
  thana: ['थाना'],
  shikayat: ['शिकायत'],
  parivad: ['परिवाद'],
  parivadi: ['परिवादी'],
  vipakshi: ['विपक्षी'],
  aayog: ['आयोग'],
  nyayalaya: ['न्यायालय'],
  adhivakta: ['अधिवक्ता'],
  dhanyawad: ['धन्यवाद'],
  shukriya: ['शुक्रिया'],
};

const LETTER_SEGMENT_MAP: Record<string, string> = {
  a: 'ए', ae: 'ए', ey: 'ए',
  b: 'बी', bi: 'बी', bee: 'बी',
  c: 'सी', si: 'सी', see: 'सी',
  d: 'डी', di: 'डी', dee: 'डी',
  e: 'ई', ee: 'ई',
  f: 'एफ', ef: 'एफ', af: 'एफ',
  g: 'जी', ji: 'जी', jee: 'जी',
  h: 'एच', ech: 'एच', aich: 'एच',
  i: 'आई', ai: 'आई',
  j: 'जे', je: 'जे', jay: 'जे',
  k: 'के', ke: 'के', kay: 'के',
  l: 'एल', el: 'एल',
  m: 'एम', em: 'एम',
  n: 'एन', en: 'एन',
  o: 'ओ',
  p: 'पी', pi: 'पी', pee: 'पी',
  q: 'क्यू', kyu: 'क्यू',
  r: 'आर', ar: 'आर', aar: 'आर',
  s: 'एस', es: 'एस',
  t: 'टी', ti: 'टी', tee: 'टी',
  u: 'यू', yu: 'यू', you: 'यू',
  v: 'वी', vi: 'वी', vee: 'वी',
  w: 'डब्ल्यू',
  x: 'एक्स', ex: 'एक्स',
  y: 'वाई', wai: 'वाई',
  z: 'ज़ेड', zed: 'ज़ेड',
  ch: 'सीएच',
  dot: 'डॉट',
};

/**
 * Checks whether a token is a genuine English word that should remain English on Space.
 */
export function isGenuineEnglishWord(token: string, prevContext = ''): boolean {
  if (!token) return false;
  const trimmed = token.trim();
  const lower = trimmed.toLowerCase();

  // Context rule: "Consumer Nyay Mitra" keeps brand words in English
  if ((lower === 'nyay' || lower === 'mitra' || lower === 'seva') && /\bconsumer(\s+nyay)?\s*$/i.test(prevContext)) {
    return true;
  }

  // Known Hinglish/Hindi words always convert unless explicitly kept as English
  if (HINGLISH_DICTIONARY[lower]) {
    return false;
  }

  // Genuine English words
  if (COMMON_ENGLISH_WORDS.has(lower)) {
    return true;
  }

  return false;
}

/**
 * Transliterates dotted or hyphenated segmented phonetic tokens like:
 * - ech.di.af.si -> ['एच.डी.एफ.सी', 'एचडीएफसी', 'एच.डी.एफ.सी.']
 * - e-ch-d-i -> ['ई-सीएच-डी-आई', 'एच-डी-आई', 'एचडीआई']
 * - d.o.t -> ['डी.ओ.टी', 'डॉट', 'द.ओ.त']
 */
export function transliterateSegmentedToken(token: string): string[] {
  const results: string[] = [];
  const hasTrailingDot = token.endsWith('.');
  const cleanCore = hasTrailingDot ? token.slice(0, -1) : token;
  const parts = cleanCore.split(/([.\-]+)/);
  const segs = parts.filter((p) => p.length > 0 && !/^[.\-]+$/.test(p));
  if (segs.length === 0) return [];

  // 1. Letter/pronunciation-aware segmented conversion
  const letterMappedParts = parts.map((part) => {
    if (/^[.\-]+$/.test(part)) return part;
    const low = part.toLowerCase();
    return LETTER_SEGMENT_MAP[low] || phoneticTransliterateWord(low) || part;
  });
  const dottedMapped = letterMappedParts.join('') + (hasTrailingDot ? '.' : '');
  if (dottedMapped && !/[a-zA-Z]/.test(dottedMapped)) {
    results.push(dottedMapped);
  }

  // 2. Merged acronym form without dots/hyphens (e.g. एचडीएफसी)
  const mergedLetters = segs
    .map((s) => LETTER_SEGMENT_MAP[s.toLowerCase()] || phoneticTransliterateWord(s))
    .join('');
  if (mergedLetters && !/[a-zA-Z]/.test(mergedLetters)) {
    results.push(mergedLetters);
  }

  // 3. Special whole-word pronunciation for segmented words like d.o.t -> डॉट, e-ch-d-i -> एच-डी-आई
  const joinedRaw = segs.join('').toLowerCase();
  if (LETTER_SEGMENT_MAP[joinedRaw]) {
    results.push(LETTER_SEGMENT_MAP[joinedRaw]);
  }

  // Special handling for merged adjacent letters like e + ch -> ech (एच)
  if (segs.length >= 2) {
    const coalesced: string[] = [];
    for (let idx = 0; idx < parts.length; idx++) {
      const curr = parts[idx];
      if (/^[.\-]+$/.test(curr)) {
        coalesced.push(curr);
        continue;
      }
      const nextSep = parts[idx + 1];
      const nextSeg = parts[idx + 2];
      if (
        nextSep &&
        /^[.\-]+$/.test(nextSep) &&
        nextSeg &&
        (curr + nextSeg).toLowerCase() === 'ech'
      ) {
        coalesced.push(LETTER_SEGMENT_MAP['ech']);
        idx += 2;
      } else {
        coalesced.push(LETTER_SEGMENT_MAP[curr.toLowerCase()] || phoneticTransliterateWord(curr));
      }
    }
    const coalescedStr = coalesced.join('') + (hasTrailingDot ? '.' : '');
    if (coalescedStr && !/[a-zA-Z]/.test(coalescedStr)) {
      results.push(coalescedStr);
    }
  }

  // 4. Direct phonetic syllable conversion of each segment
  const phoneticParts = parts.map((part) => {
    if (/^[.\-]+$/.test(part)) return part;
    return HINGLISH_DICTIONARY[part.toLowerCase()] || phoneticTransliterateWord(part);
  });
  const phoneticJoined = phoneticParts.join('') + (hasTrailingDot ? '।' : '');
  if (phoneticJoined && !/[a-zA-Z]/.test(phoneticJoined)) {
    results.push(phoneticJoined);
  }

  return Array.from(new Set(results.filter(Boolean)));
}

/**
 * Generates contextual Devanagari phonetic variants for an unseen word
 * (e.g., dental vs retroflex, short vs long matras) without random garbage.
 */
function generatePhoneticVariants(word: string): string[] {
  const base = cleanMixedScript(phoneticTransliterateWord(word));
  if (!base || /[a-zA-Z]/.test(base)) return [];

  const variants: string[] = [base];

  // Common linguistic variations in Hindi typing
  if (base.includes('ि')) variants.push(base.replace(/ि/g, 'ी'));
  if (base.includes('ी')) variants.push(base.replace(/ी/g, 'ि'));
  if (base.includes('ु')) variants.push(base.replace(/ु/g, 'ू'));
  if (base.startsWith('द') && !base.startsWith('दी')) {
    variants.push('ड' + base.slice(1));
  }
  if (base.startsWith('त')) {
    variants.push('ट' + base.slice(1));
  }

  return Array.from(new Set(variants.filter((v) => v && !/[a-zA-Z]/.test(v))));
}

/**
 * Synchronous multi-suggestion generator (< 1ms) for real-time dropdown autocomplete.
 */
export function getTransliterationSuggestionsSync(
  token: string,
  prevContext = ''
): { suggestions: string[]; defaultValue: string; isEnglishWord: boolean } {
  const trimmed = token.trim();
  if (!trimmed) {
    return { suggestions: [], defaultValue: token, isEnglishWord: false };
  }

  // Preserve pure numbers, emails, URLs
  if (/^[0-9\/\-\.:@_]+$/.test(trimmed) || trimmed.includes('@') || /^https?:/i.test(trimmed)) {
    return { suggestions: [], defaultValue: trimmed, isEnglishWord: true };
  }

  const lower = trimmed.toLowerCase();

  // 1. Segmented / dotted / hyphenated pattern (e.g. ech.di.af.si, e-ch-d-i, d.o.t)
  if (/[.\-]/.test(trimmed)) {
    const segResults = transliterateSegmentedToken(trimmed);
    const list = Array.from(new Set([...segResults, trimmed])).slice(0, 6);
    return {
      suggestions: list,
      defaultValue: segResults[0] || trimmed,
      isEnglishWord: false,
    };
  }

  // 2. Check if genuine English word (preserve English on Space, offer Hindi in dropdown)
  if (isGenuineEnglishWord(trimmed, prevContext)) {
    const cached = SUGGESTIONS_CACHE.get(lower) || [];
    const hindiCandidates = Array.from(
      new Set([
        ...(ENGLISH_WORD_TRANSLIT[lower] || []),
        ...cached,
        ...generatePhoneticVariants(trimmed),
      ])
    ).filter((s) => s !== trimmed && !/[a-zA-Z]/.test(s));

    const suggestions = Array.from(new Set([trimmed, ...hindiCandidates])).slice(0, 6);
    return {
      suggestions,
      defaultValue: trimmed,
      isEnglishWord: true,
    };
  }

  // 3. Single-character suggestions (e.g., d -> द, ड, दी, डी, दे, दो)
  if (lower.length === 1 && SINGLE_CHAR_SUGGESTIONS[lower]) {
    const list = [...SINGLE_CHAR_SUGGESTIONS[lower], trimmed].slice(0, 6);
    return {
      suggestions: list,
      defaultValue: SINGLE_CHAR_SUGGESTIONS[lower][0],
      isEnglishWord: false,
    };
  }

  // 4. Short-syllable suggestions (e.g., di -> दि, दी, डि, डी)
  if (lower.length <= 3 && SHORT_SYLLABLE_SUGGESTIONS[lower]) {
    let baseList = [...SHORT_SYLLABLE_SUGGESTIONS[lower]];
    // Context boost: if preceded by a single Hindi letter abbreviation (like "एच"), boost डी/सी/पी etc.
    if (/(?:^|\s)(?:ए|बी|सी|डी|ई|एफ|जी|एच|आई|जे|के|एल|एम|एन|ओ|पी|आर|एस|टी|यू|वी)\s*$/u.test(prevContext)) {
      const longVowels = baseList.filter((w) => w.endsWith('ी') || w.endsWith('े'));
      const others = baseList.filter((w) => !w.endsWith('ी') && !w.endsWith('े'));
      baseList = [...longVowels, ...others];
    }
    const list = Array.from(new Set([...baseList, trimmed])).slice(0, 6);
    return {
      suggestions: list,
      defaultValue: baseList[0],
      isEnglishWord: false,
    };
  }

  // 5. Multi-candidate dictionary & cache + prefix autocomplete
  const candidates: string[] = [];

  if (HINGLISH_MULTI_SUGGESTIONS[lower]) {
    candidates.push(...HINGLISH_MULTI_SUGGESTIONS[lower]);
  }
  if (HINGLISH_DICTIONARY[lower]) {
    candidates.push(HINGLISH_DICTIONARY[lower]);
  }
  if (SUGGESTIONS_CACHE.has(lower)) {
    candidates.push(...SUGGESTIONS_CACHE.get(lower)!);
  } else if (TRANSLIT_CACHE.has(lower)) {
    candidates.push(TRANSLIT_CACHE.get(lower)!);
  }

  // Algorithmic phonetic variants
  candidates.push(...generatePhoneticVariants(trimmed));

  // Dictionary prefix autocomplete for partial words >= 3 chars (e.g., "namas" -> "नमस्ते")
  if (lower.length >= 3) {
    let prefixMatches = 0;
    for (const [k, v] of Object.entries(HINGLISH_DICTIONARY)) {
      if (k.startsWith(lower) && k !== lower) {
        candidates.push(v);
        prefixMatches++;
        if (prefixMatches >= 2) break;
      }
    }
  }

  const cleanCandidates = Array.from(
    new Set(candidates.map((c) => cleanMixedScript(c)).filter((c) => c && !/[a-zA-Z]/.test(c)))
  );

  const defaultVal = cleanCandidates[0] || trimmed;
  const suggestions = Array.from(new Set([...cleanCandidates, trimmed])).slice(0, 6);

  return {
    suggestions,
    defaultValue: defaultVal,
    isEnglishWord: false,
  };
}

/**
 * Instant synchronous word transliteration for Space/Enter/Punctuation.
 */
export function transliterateWordImmediate(word: string, prevContext = ''): string {
  if (!word || !word.trim()) return word;
  const { defaultValue } = getTransliterationSuggestionsSync(word, prevContext);
  return defaultValue || word;
}

/**
 * Asynchronously fetches ranked Hindi suggestions from Google Input Tools (via Next.js proxy)
 * with caching and AbortSignal support.
 */
export async function fetchGoogleTransliterationSuggestions(
  word: string,
  num = 6,
  signal?: AbortSignal
): Promise<string[]> {
  const trimmed = word.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const lower = trimmed.toLowerCase();

  if (SUGGESTIONS_CACHE.has(lower)) {
    return SUGGESTIONS_CACHE.get(lower)!;
  }

  if (/^[0-9\/\-\.:@_]+$/.test(trimmed) || trimmed.includes('@') || /^https?:/i.test(trimmed)) {
    return [];
  }

  // Skip API call for dotted/segmented tokens (handled by our specialized segmented engine)
  if (/[.\-]/.test(trimmed)) {
    return transliterateSegmentedToken(trimmed);
  }

  try {
    const localUrl = `/api/transliterate?text=${encodeURIComponent(trimmed)}&num=${num}`;
    const res = await fetch(localUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      const rawList: string[] = Array.isArray(data?.suggestions)
        ? data.suggestions
        : data?.result && data.result !== trimmed
        ? [data.result]
        : [];

      const cleaned = Array.from(
        new Set(
          rawList
            .map((item) => cleanMixedScript(item))
            .filter((item) => item && !/[a-zA-Z]/.test(item))
        )
      );

      if (cleaned.length > 0) {
        SUGGESTIONS_CACHE.set(lower, cleaned);
        TRANSLIT_CACHE.set(lower, cleaned[0]);
        return cleaned;
      }
    }
  } catch {
    // Aborted or offline — fail silently and rely on local suggestions
  }

  return [];
}

/**
 * Asynchronously fetches high-accuracy transliteration via Google Input Tools API,
 * using the Next.js server proxy with memory caching.
 */
export async function fetchGoogleTransliteration(word: string): Promise<string> {
  const trimmed = word.trim();
  if (!trimmed) return word;

  if (isGenuineEnglishWord(trimmed)) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (HINGLISH_DICTIONARY[lower]) {
    return HINGLISH_DICTIONARY[lower];
  }
  if (TRANSLIT_CACHE.has(lower)) {
    const cached = TRANSLIT_CACHE.get(lower)!;
    if (cached && !/[a-zA-Z]/.test(cached)) {
      return cached;
    }
  }

  const suggestions = await fetchGoogleTransliterationSuggestions(trimmed, 3);
  if (suggestions.length > 0) {
    return suggestions[0];
  }

  return transliterateWordImmediate(trimmed);
}

/**
 * Detects whether a text chunk is a complete English sentence rather than Hinglish.
 * Checks for standard English auxiliary words, pronouns, and sentence syntax.
 */
export function isEnglishSentence(text: string): boolean {
  if (!text || text.trim().length < 5) return false;

  const englishMarkers = [
    'i', 'you', 'we', 'they', 'he', 'she', 'it',
    'want', 'have', 'has', 'had', 'not', 'received', 'refund', 'complaint',
    'file', 'filed', 'filing', 'paid', 'pay', 'order', 'ordered', 'delivered',
    'please', 'my', 'our', 'your', 'their', 'his', 'her',
    'the', 'this', 'that', 'these', 'those',
    'is', 'am', 'are', 'was', 'were', 'will', 'would', 'shall', 'should', 'can', 'could',
    'from', 'with', 'without', 'because', 'against', 'company', 'service',
  ];

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length < 3) return false;

  let matchCount = 0;
  for (const w of words) {
    if (englishMarkers.includes(w)) {
      matchCount++;
    }
  }

  return matchCount >= Math.min(3, Math.ceil(words.length * 0.45));
}

/**
 * Common legal complaint sentences dictionary for offline translation
 */
const COMMON_SENTENCE_TRANSLATIONS: Record<string, string> = {
  'i want to file a complaint': 'मैं एक परिवाद दर्ज करना चाहता हूँ।',
  'i want to file a complaint.': 'मैं एक परिवाद दर्ज करना चाहता हूँ।',
  'i have not received my refund': 'मुझे मेरा रिफंड नहीं मिला है।',
  'i have not received my refund.': 'मुझे मेरा रिफंड नहीं मिला है।',
  'my insurance claim was rejected': 'मेरा बीमा दावा निरस्त कर दिया गया था।',
  'my insurance claim was rejected.': 'मेरा बीमा दावा निरस्त कर दिया गया था।',
  'the company refused to refund my money': 'कंपनी ने मेरे पैसे वापस करने से इनकार कर दिया।',
  'the product delivered was defective': 'वितरित किया गया उत्पाद दोषपूर्ण था।',
  'there is severe deficiency in service': 'सेवा में गंभीर कमी है।',
  'please grant compensation for mental agony': 'कृपया मानसिक संताप हेतु मुआवजा प्रदान करें।',
  'i purchased goods on': 'मैंने सामान खरीदा था दिनांक',
};

/**
 * Translates a complete English sentence into Hindi.
 * Falls back to word-by-word transliteration if translation is unavailable.
 */
export async function translateEnglishSentence(sentence: string): Promise<string> {
  const trimmed = sentence.trim();
  if (!trimmed) return sentence;

  const lower = trimmed.toLowerCase();
  if (TRANSLATE_CACHE.has(lower)) {
    return TRANSLATE_CACHE.get(lower)!;
  }

  // Check offline dictionary first
  if (COMMON_SENTENCE_TRANSLATIONS[lower]) {
    const res = COMMON_SENTENCE_TRANSLATIONS[lower];
    TRANSLATE_CACHE.set(lower, res);
    return res;
  }

  // 1. Try local server route /api/translate
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.result && typeof data.result === 'string') {
        TRANSLATE_CACHE.set(lower, data.result);
        return data.result;
      }
    }
  } catch {
    // Try direct endpoint if server route unavailable
  }

  // 2. Direct Google Translate client endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(
      trimmed
    )}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map((item: unknown) => (Array.isArray(item) ? item[0] : '')).join('');
        if (translated && translated.trim().length > 0) {
          TRANSLATE_CACHE.set(lower, translated);
          return translated;
        }
      }
    }
  } catch {
    // Fallback to full text transliteration
  }

  return transliterateFullText(trimmed);
}

/**
 * Transliterates an entire string of text preserving punctuation,
 * numbers, emails, and spacing, ensuring 100% Devanagari script.
 */
export async function transliterateFullText(text: string): Promise<string> {
  if (!text) return '';

  const tokens = text.split(/(\s+|[.,;!?()[\]{}"'\-\/]+)/);

  const convertedTokens = await Promise.all(
    tokens.map(async (tok) => {
      if (/^[\s.,;!?()[\]{}"'\-\/]+$/.test(tok)) {
        return tok;
      }
      if (/^[0-9\/\-\.:@_]+$/.test(tok) || tok.includes('@') || tok.startsWith('http')) {
        return tok;
      }
      return await fetchGoogleTransliteration(tok);
    })
  );

  return cleanMixedScript(convertedTokens.join(''));
}

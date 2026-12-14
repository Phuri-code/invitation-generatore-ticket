import type { Language, SectionType } from "@/types/invitation";

export interface InvitationCopy {
  openInvitation: string;
  together: string;
  weddingOf: string;
  scroll: string;
  countdown: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  almostHere: string;
  couple: string;
  message: string;
  gallery: string;
  viewGallery: string;
  schedule: string;
  location: string;
  getDirections: string;
  rsvp: string;
  rsvpIntro: string;
  yourName: string;
  phone: string;
  phoneOptional: string;
  attendance: string;
  attending: string;
  notAttending: string;
  maybe: string;
  numberOfGuests: string;
  guestNote: string;
  sendRsvp: string;
  sending: string;
  rsvpThanks: string;
  rsvpClosed: string;
  qr: string;
  scanToOpen: string;
  weddingGift: string;
  thanks: string;
  withLove: string;
  share: string;
  copyLink: string;
  linkCopied: string;
  photos: string;
  close: string;
  next: string;
  previous: string;
  previewNote: string;
  eventTime: string;
}

const COPY: Record<Language, InvitationCopy> = {
  en: {
    openInvitation: "Open invitation",
    together: "Together with their families",
    weddingOf: "The wedding of",
    scroll: "Scroll to enter",
    countdown: "Counting down",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    almostHere: "Today is the day — we are so glad you are here.",
    couple: "The bride & groom",
    message: "With joyful hearts",
    gallery: "Our moments",
    viewGallery: "View all photographs",
    schedule: "Wedding programme",
    location: "Where we celebrate",
    getDirections: "Get directions",
    rsvp: "Will you join us?",
    rsvpIntro: "Kindly respond so we can prepare a place for you.",
    yourName: "Your name",
    phone: "Phone number",
    phoneOptional: "Phone (optional)",
    attendance: "Will you attend?",
    attending: "Joyfully attending",
    notAttending: "Unable to attend",
    maybe: "Not sure yet",
    numberOfGuests: "Number of guests",
    guestNote: "A message for the couple",
    sendRsvp: "Send RSVP",
    sending: "Sending…",
    rsvpThanks: "Thank you — your response has been saved.",
    rsvpClosed: "RSVP is closed for this invitation.",
    qr: "Share the invitation",
    scanToOpen: "Scan to open the invitation",
    weddingGift: "Wedding gift",
    thanks: "Thank you",
    withLove: "With love",
    share: "Share",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    photos: "Photographs",
    close: "Close",
    next: "Next",
    previous: "Previous",
    previewNote: "Preview mode — RSVP is disabled.",
    eventTime: "Time",
  },
  km: {
    openInvitation: "សូមចូលរួម",
    together: "រួមគ្នាជាមួយគ្រួសារទាំងសងខាង",
    weddingOf: "ពិធីមង្គលការរបស់",
    scroll: "រំកិលចុះក្រោម",
    countdown: "រាប់ថយក្រោយ",
    days: "ថ្ងៃ",
    hours: "ម៉ោង",
    minutes: "នាទី",
    seconds: "វិនាទី",
    almostHere: "ថ្ងៃនេះជាថ្ងៃមង្គលការរបស់យើងខ្ញុំ — អរគុណដែលលោកអ្នកបានមកដល់។",
    couple: "កូនកំលោះ និងកូនក្រមុំ",
    message: "សារអញ្ជើញដ៏គួរឱ្យគោរព",
    gallery: "ពេលវេលាដ៏ស្រស់ស្អាត",
    viewGallery: "មើលរូបថតទាំងអស់",
    schedule: "កម្មវិធីមង្គលការ",
    location: "ទីតាំងពិធី",
    getDirections: "យកទិសដៅ",
    rsvp: "តើលោកអ្នកនឹងចូលរួមឬ?",
    rsvpIntro: "សូមឆ្លើយតប ដើម្បីយើងខ្ញុំរៀបចំកន្លែងសម្រាប់លោកអ្នក។",
    yourName: "ឈ្មោះរបស់លោកអ្នក",
    phone: "លេខទូរស័ព្ទ",
    phoneOptional: "លេខទូរស័ព្ទ (ស្រេចចិត្ត)",
    attendance: "តើលោកអ្នកនឹងចូលរួមឬ?",
    attending: "ចូលរួមដោយសប្បាយចិត្ត",
    notAttending: "មិនអាចចូលរួមបាន",
    maybe: "មិនទាន់ច្បាស់",
    numberOfGuests: "ចំនួនអ្នកចូលរួម",
    guestNote: "សារជូនពរគូស្នេហ៍",
    sendRsvp: "ផ្ញើការឆ្លើយតប",
    sending: "កំពុងផ្ញើ…",
    rsvpThanks: "អរគុណ! ការឆ្លើយតបរបស់លោកអ្នកត្រូវបានរក្សាទុក។",
    rsvpClosed: "ការឆ្លើយតបត្រូវបានបិទសម្រាប់ការអញ្ជើញនេះ។",
    qr: "ចែករំលែកការអញ្ជើញ",
    scanToOpen: "ស្កេនដើម្បីបើកការអញ្ជើញ",
    weddingGift: "អំណោយមង្គលការ",
    thanks: "សេចក្តីអរគុណ",
    withLove: "ដោយក្តីស្រលាញ់",
    share: "ចែករំលែក",
    copyLink: "ចម្លងតំណ",
    linkCopied: "ចម្លងតំណរួចរាល់",
    photos: "រូបថត",
    close: "បិទ",
    next: "បន្ទាប់",
    previous: "មុន",
    previewNote: "របៀបមើលសាកល្បង — ការឆ្លើយតបត្រូវបានបិទ។",
    eventTime: "ម៉ោង",
  },
  zh: {
    openInvitation: "打开邀请函",
    together: "携全家恭请",
    weddingOf: "婚礼邀请",
    scroll: "向下滑动",
    countdown: "婚礼倒计时",
    days: "天",
    hours: "时",
    minutes: "分",
    seconds: "秒",
    almostHere: "今天就是我们的大日子，感谢您的到来。",
    couple: "新郎与新娘",
    message: "诚挚邀请",
    gallery: "美好瞬间",
    viewGallery: "查看全部照片",
    schedule: "婚礼流程",
    location: "婚礼地点",
    getDirections: "获取路线",
    rsvp: "您会出席吗？",
    rsvpIntro: "请回复，以便我们为您安排座位。",
    yourName: "您的姓名",
    phone: "联系电话",
    phoneOptional: "联系电话（选填）",
    attendance: "是否出席",
    attending: "欣然出席",
    notAttending: "无法出席",
    maybe: "尚未确定",
    numberOfGuests: "出席人数",
    guestNote: "给新人的祝福",
    sendRsvp: "提交回复",
    sending: "提交中…",
    rsvpThanks: "感谢您的回复，我们已收到。",
    rsvpClosed: "本邀请函已关闭回复。",
    qr: "分享邀请函",
    scanToOpen: "扫码打开邀请函",
    weddingGift: "婚礼礼金",
    thanks: "衷心感谢",
    withLove: "爱你们的",
    share: "分享",
    copyLink: "复制链接",
    linkCopied: "链接已复制",
    photos: "照片",
    close: "关闭",
    next: "下一张",
    previous: "上一张",
    previewNote: "预览模式 — 回复功能已禁用。",
    eventTime: "时间",
  },
};

export function getCopy(language: Language): InvitationCopy {
  return COPY[language] ?? COPY.en;
}

export const LANGUAGE_OPTIONS: { value: Language; label: string; short: string }[] = [
  { value: "km", label: "ភាសាខ្មែរ", short: "ខ្មែរ" },
  { value: "en", label: "English", short: "EN" },
  { value: "zh", label: "中文", short: "中文" },
];

export const SECTION_HEADINGS: Record<SectionType, keyof InvitationCopy> = {
  cover: "weddingOf",
  couple: "couple",
  message: "message",
  countdown: "countdown",
  gallery: "gallery",
  schedule: "schedule",
  location: "location",
  rsvp: "rsvp",
  qr: "qr",
  thanks: "thanks",
};

export const LOCALES: Record<Language, string> = {
  km: "km-KH",
  en: "en-GB",
  zh: "zh-CN",
};

// Edit this file to update artists, releases and links.
// Pictures live in public/images/artists and public/images/releases, named <id>.webp.

export const email = 'Admin@nilosmedia.com'

export const socials = [
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/nilosmedia' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/@Nilosmedia' },
  { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@nilosmedia' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/nilosmedia' },
]

// Nilos itself on the music apps
export const labelListen = {
  spotify: 'https://open.spotify.com/artist/5jMcn5ITuJtBkb1oxY2Jqe',
  apple: 'https://music.apple.com/artist/nilos/1785943975',
  anghami: 'https://play.anghami.com/artist/21316652',
}

// TODO: add Mohammed's social links and email here if he wants them shown.
export const founder = { en: 'Mohammed A Kaballo', ar: 'محمد أ. كبلو' }

const ahmed = { en: 'Ahmed Amin', ar: 'أحمد أمين' }
const ali = { en: 'Ali Naseraldeen', ar: 'علي نصرالدين' }
const essam = { en: 'Essam Satti', ar: 'عصام ساتي' }
const awab = { en: 'AwabTheRapper', ar: 'أواب' }

export const artists = [
  {
    id: 'essam-satti',
    name: essam,
    size: [1000, 1250],
    listen: {
      spotify: 'https://open.spotify.com/artist/4G0Y7SHFiexAC2U8UU5EVy',
      apple: 'https://music.apple.com/artist/esaam-satti/1612276853',
      anghami: 'https://play.anghami.com/artist/13703903',
    },
  },
  {
    id: 'ali-naseraldeen',
    name: ali,
    size: [1000, 1250],
    listen: {
      spotify: 'https://open.spotify.com/artist/7f57uC78jbchvWZjdQf96c',
      apple: 'https://music.apple.com/artist/ali-naseraldeen/1612293599',
      anghami: 'https://play.anghami.com/artist/16086916',
    },
  },
  {
    id: 'ahmed-amin',
    name: ahmed,
    size: [557, 696],
    listen: {
      spotify: 'https://open.spotify.com/artist/4stqFN7il72O0QGuuNfg7P',
      apple: 'https://music.apple.com/artist/ahmed-amin/1470962912',
      anghami: 'https://play.anghami.com/artist/4872',
    },
  },
  {
    id: 'awabtherapper',
    name: awab,
    size: [565, 706],
    listen: {
      spotify: 'https://open.spotify.com/artist/3vp9zXL4KXZZaZ64Pp6W5X',
      apple: 'https://music.apple.com/artist/awabtherapper/1719555551',
      anghami: 'https://play.anghami.com/artist/19586309',
    },
  },
]

// Newest first. The first one is the large featured release.
export const latest = [
  {
    id: 'jannanna',
    title: { en: 'Jannanna', ar: 'جننا' },
    by: [ahmed],
    youtube: 'https://www.youtube.com/watch?v=HNRsb4bRc-g',
  },
  {
    id: 'sinko',
    title: { en: 'Sinko', ar: 'سينكو' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=icrVmqcPNSs',
  },
  {
    id: 'felana',
    title: { en: 'Felana', ar: 'فلانة' },
    by: [ahmed],
    youtube: 'https://www.youtube.com/watch?v=EU9eKKQbc3o',
  },
  {
    id: 'solo-leveling',
    title: { en: 'Solo Leveling', ar: 'سولو ليفلنغ' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=B-Czrk33MCg',
  },
  {
    id: 'last-player',
    title: { en: 'Last Player', ar: 'العابث الأخير' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=gFUrTuqPlUc',
  },
  {
    id: 'shwar3iat',
    title: { en: 'Shwar3iat', ar: 'شوارعيات' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=TKP3q-y_tyM',
  },
  {
    id: 'ana-mno',
    title: { en: 'Ana Mno', ar: 'أنا منو' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=TWVLaUYE5ac',
  },
  {
    id: 'fanan',
    title: { en: 'Fanan', ar: 'فنان' },
    by: [awab],
    youtube: 'https://www.youtube.com/watch?v=uqnEdgAmTo8',
  },
]

// Top six, in order. The river section has exactly six stops.
export const top = [
  {
    id: 'ahl-al-ammar',
    title: { en: 'Ahl Al Ammar', ar: 'أهل العمار' },
    by: [essam, ali],
    youtube: 'https://www.youtube.com/watch?v=Kzg_q8IUdXk',
  },
  {
    id: 'sari-alleil',
    title: { en: 'Sari Alleil', ar: 'ساري الليل' },
    by: [essam, ali],
    youtube: 'https://www.youtube.com/watch?v=hf7hsmdpf9I',
  },
  {
    id: 'naseem-shabbal',
    title: { en: 'Naseem Shabbal', ar: 'نسيم شبال' },
    by: [essam, ali],
    youtube: 'https://www.youtube.com/watch?v=iJT43KT9-Ec',
  },
  {
    id: 'aghbash',
    title: { en: 'Aghbash', ar: 'أغبش' },
    by: [{ en: 'Morwan Shady', ar: 'مروان شيدي' }, ali],
    youtube: 'https://www.youtube.com/watch?v=eoLqndo33ec',
  },
  {
    id: 'tanabil',
    title: { en: 'Tanabil', ar: 'تنابل' },
    by: [ali, essam],
    youtube: 'https://www.youtube.com/watch?v=Mh4Gv7LayAI',
  },
  {
    id: 'ya-ghareeb',
    youtube: 'https://www.youtube.com/watch?v=R1Srxyx9isU',
    title: { en: 'Ya Ghareeb', ar: 'يا غريب' },
    by: [{ en: 'Badr Aldin Abdelaal', ar: 'بدرالدين عبدالعال' }, { en: 'Shahd Mahmoud', ar: 'شهد محمود' }],
  },
]

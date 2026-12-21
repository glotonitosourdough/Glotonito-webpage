/* ─────────────────────────────────────────────────────────────
   Glotonito Sourdough — the menu
   This is the ONE place to change loaves and prices.
   The menu on the page, the order builder and the LINE message
   are all built from this list.

   To add a loaf: copy one block, give it a new id, fill it in.
   To take a loaf off the menu: set  onMenu: false
   price.full / price.half are in baht.
   weight.full / weight.half: leave '' to hide, e.g. '780 g'
   allergens: any of 'wheat', 'sesame', 'walnuts', 'milk'
   photo: '' or a file in assets/photos/ (real photos only)
   ───────────────────────────────────────────────────────────── */
var MENU = [
  {
    id: 'original',
    onMenu: true,
    name: { en: 'Original', th: 'ออริจินัล' },
    blurb: {
      en: 'Flour, water, salt and time. Crisp crust, open crumb.',
      th: 'แป้ง น้ำ เกลือ และเวลา เปลือกกรอบ เนื้อโปร่ง'
    },
    price: { full: 290, half: 175 },
    weight: { full: '', half: '' },
    allergens: ['wheat'],
    photo: 'assets/photos/original-loaf.jpg'
  },
  {
    id: 'wholegrain',
    onMenu: true,
    name: { en: 'Multigrain', th: 'มัลติเกรน' },   // renamed from Whole grain, Dec 18
    blurb: {
      en: 'Nutty and hearty, made with whole grains.',
      th: 'หอมธัญพืช เนื้อแน่นกำลังดี'
    },
    price: { full: 310, half: 185 },
    weight: { full: '', half: '' },
    allergens: ['wheat', 'sesame'],   // black sesame shows in the crumb (photo, Dec 18)
    photo: 'assets/photos/wholegrain.jpg'
  },
  {
    id: 'sesame',
    onMenu: true,
    name: { en: 'Sesame', th: 'งา' },
    blurb: {
      en: 'Sesame seeds folded all through the dough.',
      th: 'ผสมเมล็ดงาทั่วทั้งเนื้อขนมปัง หอมมัน'
    },
    price: { full: 310, half: 185 },
    weight: { full: '', half: '' },
    allergens: ['wheat', 'sesame'],
    photo: ''
  },
  {
    id: 'walnut-cranberry',
    onMenu: true,
    name: { en: 'Walnut cranberry', th: 'วอลนัทแครนเบอร์รี่' },
    blurb: {
      en: 'Real walnuts and cranberries, a little sweet.',
      th: 'วอลนัทและแครนเบอร์รี่แท้ หวานนิด ๆ'
    },
    price: { full: 365, half: 230 },
    weight: { full: '', half: '' },
    allergens: ['wheat', 'walnuts'],
    photo: 'assets/photos/walnut-cranberry.jpg'
  },
  {
    id: 'cheddar-jalapeno',
    onMenu: true,
    name: { en: 'Cheddar jalapeño', th: 'เชดดาร์ฮาลาปิโน่' },
    blurb: {
      en: 'Cheddar and pickled jalapeño, with a gentle kick.',
      th: 'ชีสเชดดาร์กับพริกฮาลาปิโน่ดอง เผ็ดนิด ๆ'
    },
    price: { full: 365, half: 230 },
    weight: { full: '', half: '' },
    allergens: ['wheat', 'milk'],
    photo: 'assets/photos/cheddar-jalapeno.jpg'
  }
];

/* Words used for allergens, sizes and slicing, in both languages */
var WORDS = {
  allergen: {
    wheat:   { en: 'wheat (gluten)', th: 'ข้าวสาลี (กลูเตน)' },
    sesame:  { en: 'sesame',         th: 'งา' },
    walnuts: { en: 'walnuts',        th: 'วอลนัท' },
    milk:    { en: 'milk (cheese)',  th: 'นม (ชีส)' }
  },
  size:  { full: { en: 'Full loaf', th: 'เต็มก้อน' }, half: { en: 'Half loaf', th: 'ครึ่งก้อน' } },
  slice: { sliced: { en: 'Sliced', th: 'หั่น' },      whole: { en: 'Whole', th: 'ไม่หั่น' } }
};

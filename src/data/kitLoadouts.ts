import type { BilingualText, HazardId } from '../types';

export type KitItemVisual =
  | 'water'
  | 'waterproofPouch'
  | 'torch'
  | 'whistle'
  | 'firstAid'
  | 'powerBank'
  | 'ors'
  | 'shoes'
  | 'mask'
  | 'dampCloth'
  | 'gloves'
  | 'keysId'
  | 'blanket'
  | 'raincoat'
  | 'rations'
  | 'radio'
  | 'cap'
  | 'fan';

export interface DisasterKitSupply {
  id: string;
  visual: KitItemVisual;
  name: BilingualText;
  qty: BilingualText;
}

export const DISASTER_KIT_LOADOUTS: Record<HazardId, DisasterKitSupply[]> = {
  flood: [
    {
      id: 'fl-water',
      visual: 'water',
      name: { en: 'Drinking Water', hi: 'पीने का पानी' },
      qty: { en: '2L × 3 bottles (72h)', hi: '2 लीटर × 3 बोतल' },
    },
    {
      id: 'fl-pouch',
      visual: 'waterproofPouch',
      name: { en: 'Waterproof ID Pouch', hi: 'वाटरप्रूफ पहचान पाउच' },
      qty: { en: 'IDs & emergency cash', hi: 'दस्तावेज़ व नकद' },
    },
    {
      id: 'fl-torch',
      visual: 'torch',
      name: { en: 'LED Torch + Cells', hi: 'एलईडी टॉर्च व बैटरी' },
      qty: { en: '1 water-resistant torch', hi: '1 वाटरप्रूफ टॉर्च' },
    },
    {
      id: 'fl-whistle',
      visual: 'whistle',
      name: { en: 'Rescue Whistle', hi: 'बचाव सीटी' },
      qty: { en: 'Loud signal whistle', hi: 'तेज़ ध्वनि सीटी' },
    },
    {
      id: 'fl-ors',
      visual: 'ors',
      name: { en: 'ORS & Medicines', hi: 'ORS व आवश्यक दवा' },
      qty: { en: '6 packets + daily meds', hi: '6 पैकेट व दवाइयाँ' },
    },
    {
      id: 'fl-power',
      visual: 'powerBank',
      name: { en: 'Charged Power Bank', hi: 'चार्ज पावर बैंक' },
      qty: { en: '20,000 mAh + cable', hi: '20,000 mAh + केबल' },
    },
  ],
  earthquake: [
    {
      id: 'eq-shoes',
      visual: 'shoes',
      name: { en: 'Sturdy Closed Shoes', hi: 'मजबूत बंद जूते' },
      qty: { en: 'Protect feet from glass', hi: 'कांच-मलबे से बचाव' },
    },
    {
      id: 'eq-whistle',
      visual: 'whistle',
      name: { en: 'Emergency Whistle', hi: 'आपातकालीन सीटी' },
      qty: { en: 'For trapped signaling', hi: 'संकेत देने के लिए' },
    },
    {
      id: 'eq-aid',
      visual: 'firstAid',
      name: { en: 'First-Aid Kit', hi: 'प्राथमिक चिकित्सा किट' },
      qty: { en: 'Bandages & antiseptic', hi: 'पट्टी व एंटीसेप्टिक' },
    },
    {
      id: 'eq-torch',
      visual: 'torch',
      name: { en: 'LED Flashlight', hi: 'एलईडी टॉर्च' },
      qty: { en: 'Hands-free beam', hi: 'तेज़ रोशनी' },
    },
    {
      id: 'eq-mask',
      visual: 'mask',
      name: { en: 'Dust Masks (N95)', hi: 'धूल मास्क (N95)' },
      qty: { en: '4 masks against rubble', hi: 'मलबे की धूल से बचाव' },
    },
    {
      id: 'eq-water',
      visual: 'water',
      name: { en: 'Bottled Water & Bars', hi: 'बोतल पानी व सूखा खाना' },
      qty: { en: '48–72 hour reserve', hi: '48–72 घंटे का स्टॉक' },
    },
  ],
  fire: [
    {
      id: 'fr-cloth',
      visual: 'dampCloth',
      name: { en: 'Cotton Nose Cloth', hi: 'गीला सूती कपड़ा' },
      qty: { en: 'Wet to filter smoke', hi: 'धुएं से सांस बचाने हेतु' },
    },
    {
      id: 'fr-torch',
      visual: 'torch',
      name: { en: 'Escape Torch', hi: 'निकासी टॉर्च' },
      qty: { en: 'See through thick smoke', hi: 'धुएं में रास्ता देखने को' },
    },
    {
      id: 'fr-gloves',
      visual: 'gloves',
      name: { en: 'Heat Gloves', hi: 'सुरक्षा दस्ताने' },
      qty: { en: 'Open warm handles safely', hi: 'गर्म हैंडल खोलने हेतु' },
    },
    {
      id: 'fr-aid',
      visual: 'firstAid',
      name: { en: 'Burn Gel & Gauze', hi: 'बर्न जेल व पट्टी' },
      qty: { en: 'Immediate burn care', hi: 'त्वरित प्राथमिक उपचार' },
    },
    {
      id: 'fr-keys',
      visual: 'keysId',
      name: { en: 'Room Keys & ID Card', hi: 'चाबी व पहचान पत्र' },
      qty: { en: 'Quick exit essentials', hi: 'तुरंत निकासी हेतु' },
    },
    {
      id: 'fr-blanket',
      visual: 'blanket',
      name: { en: 'Fire Blanket & Whistle', hi: 'फायर कंबल व सीटी' },
      qty: { en: 'Compact flame shield', hi: 'अग्नि सुरक्षा कंबल' },
    },
  ],
  landslide: [
    {
      id: 'ls-rain',
      visual: 'raincoat',
      name: { en: 'Waterproof Raincoat', hi: 'वाटरप्रूफ रेनकोट' },
      qty: { en: 'Stay dry in heavy rain', hi: 'तेज़ बारिश से बचाव' },
    },
    {
      id: 'ls-aid',
      visual: 'firstAid',
      name: { en: 'First-Aid & Splint', hi: 'फर्स्ट-एड व पट्टी' },
      qty: { en: 'Trauma & wound care', hi: 'चोट उपचार किट' },
    },
    {
      id: 'ls-torch',
      visual: 'torch',
      name: { en: 'High-Beam Torch', hi: 'हाई-बीम टॉर्च' },
      qty: { en: 'Night evacuation light', hi: 'रात में रास्ता देखने हेतु' },
    },
    {
      id: 'ls-rations',
      visual: 'rations',
      name: { en: 'Dry Rations & Water', hi: 'सूखा भोजन व पानी' },
      qty: { en: 'High-energy 72h pack', hi: '72 घंटे का राशन' },
    },
    {
      id: 'ls-whistle',
      visual: 'whistle',
      name: { en: 'Whistle & ID Tag', hi: 'सीटी व पहचान कार्ड' },
      qty: { en: 'Alert slope rescue teams', hi: 'बचाव दल को संकेत' },
    },
    {
      id: 'ls-power',
      visual: 'powerBank',
      name: { en: 'Power Bank & Charger', hi: 'पावर बैंक व चार्जर' },
      qty: { en: 'Keep phone active', hi: 'फोन चालू रखने हेतु' },
    },
  ],
  cyclone: [
    {
      id: 'cy-water',
      visual: 'water',
      name: { en: 'Sealed Drinking Water', hi: 'सीलबंद पीने का पानी' },
      qty: { en: '3-day clean supply', hi: '3 दिन का साफ पानी' },
    },
    {
      id: 'cy-rations',
      visual: 'rations',
      name: { en: 'Ready-to-Eat Food', hi: 'तैयार सूखा भोजन' },
      qty: { en: 'No-cook dry packs', hi: 'बिना पकाए खाने योग्य' },
    },
    {
      id: 'cy-radio',
      visual: 'radio',
      name: { en: 'Battery AM/FM Radio', hi: 'बैटरी रेडियो' },
      qty: { en: 'IMD cyclone bulletins', hi: 'IMD बुलेटिन सुनने हेतु' },
    },
    {
      id: 'cy-pouch',
      visual: 'waterproofPouch',
      name: { en: 'Waterproof Doc Bag', hi: 'वाटरप्रूफ दस्तावेज़ बैग' },
      qty: { en: 'Certificates & cash', hi: 'सर्टिफिकेट व नकद' },
    },
    {
      id: 'cy-aid',
      visual: 'firstAid',
      name: { en: 'First-Aid & Meds', hi: 'फर्स्ट-एड व दवा' },
      qty: { en: '7-day medicines', hi: '7 दिन की नियमित दवा' },
    },
    {
      id: 'cy-torch',
      visual: 'torch',
      name: { en: 'Torch & Power Bank', hi: 'टॉर्च व पावर बैंक' },
      qty: { en: 'Power-outage backup', hi: 'बिजली गुल होने पर बैकअप' },
    },
  ],
  others: [
    {
      id: 'ot-ors',
      visual: 'ors',
      name: { en: 'ORS & Electrolytes', hi: 'ORS व इलेक्ट्रोलाइट' },
      qty: { en: '8 rehydration sachets', hi: '8 पैकेट डिहाइड्रेशन बचाव' },
    },
    {
      id: 'ot-water',
      visual: 'water',
      name: { en: 'Insulated Water Bottle', hi: 'ठंडे पानी की बोतल' },
      qty: { en: '2L chilled water', hi: '2 लीटर पानी' },
    },
    {
      id: 'ot-cap',
      visual: 'cap',
      name: { en: 'Cotton Gamcha / Cap', hi: 'सूती गमछा / टोपी' },
      qty: { en: 'Head & neck sun shade', hi: 'सिर व गर्दन ढकने हेतु' },
    },
    {
      id: 'ot-fan',
      visual: 'fan',
      name: { en: 'Cool Towel & Mini Fan', hi: 'कूल तौलिया व मिनी पंखा' },
      qty: { en: 'Heatstroke relief', hi: 'लू से तुरंत राहत' },
    },
    {
      id: 'ot-power',
      visual: 'powerBank',
      name: { en: 'Power Bank', hi: 'पावर बैंक' },
      qty: { en: 'IMD alert updates', hi: 'चेतावनी अपडेट हेतु' },
    },
    {
      id: 'ot-keys',
      visual: 'keysId',
      name: { en: 'Emergency ID & Cash', hi: 'पहचान कार्ड व नकद' },
      qty: { en: 'Student ID & small cash', hi: 'छात्र आईडी व नकद' },
    },
  ],
};

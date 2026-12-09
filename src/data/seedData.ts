import type {
  AlertFeedItem,
  ChecklistItem,
  ContactItem,
  GuideRecord,
  KitItem,
  ShelterRecord,
  SourceMappingRow,
} from '../types';

export const REVIEWED_GUIDES: GuideRecord[] = [
  {
    id: 'guide-flood',
    hazard: 'flood',
    title: {
      en: 'Flood Preparedness & Monsoon Safety',
      hi: 'बाढ़ तैयारी और मानसून सुरक्षा',
    },
    summary: {
      en: 'Reviewed guidance for Yamuna floodplains, hostel ground floors, and sudden waterlogging.',
      hi: 'यमुना बाढ़ क्षेत्र, हॉस्टल के निचले तल और अचानक जलभराव के लिए समीक्षित मार्गदर्शन।',
    },
    steps: {
      before: [
        {
          en: 'Keep torch, whistle, and original IDs in a waterproof pouch above floor level.',
          hi: 'टॉर्च, सीटी और मूल पहचान पत्र वाटरप्रूफ बैग में ऊंचाई पर रखें।',
        },
        {
          en: 'Store clean drinking water and ORS packets for at least 72 hours.',
          hi: 'कम से कम 72 घंटों के लिए पीने का पानी और ORS पैकेट सहेज कर रखें।',
        },
        {
          en: 'Pack daily prescription medicine and a basic first-aid pouch together.',
          hi: 'दैनिक आवश्यक दवा और प्राथमिक चिकित्सा किट एक साथ पैक करें।',
        },
        {
          en: 'Know the nearest higher-ground shelter and avoid basement parking during heavy rain alerts.',
          hi: 'निकटतम ऊंचे आश्रय स्थल की जानकारी रखें और भारी बारिश की चेतावनी पर बेसमेंट से बचें।',
        },
        {
          en: 'Charge phones and power banks when IMD issues an orange or red rainfall warning.',
          hi: 'IMD द्वारा ऑरेंज या रेड अलर्ट जारी होने पर फोन और पावर बैंक चार्ज रखें।',
        },
      ],
      during: [
        {
          en: 'Move immediately to upper floors or higher ground; never wait for water to enter.',
          hi: 'पानी भरने का इंतज़ार किए बिना तुरंत ऊपरी मंजिल या ऊंचे स्थान पर जाएं।',
        },
        {
          en: 'Switch off main electrical supply and gas valves before evacuating if safe to reach.',
          hi: 'यदि सुरक्षित हो तो निकलने से पहले मुख्य बिजली स्विच और गैस वाल्व बंद कर दें।',
        },
        {
          en: 'Do not walk or drive through moving floodwater; 15 cm of fast water can knock a person down.',
          hi: 'बहते बाढ़ के पानी में पैदल न चलें और न वाहन चलाएं; तेज़ बहाव खतरनाक हो सकता है।',
        },
        {
          en: 'Stay clear of fallen electric poles, submerged drains, and wet metallic railings.',
          hi: 'गिरे हुए बिजली के खंभों, खुले नालों और गीली लोहे की रेलिंग से दूर रहें।',
        },
      ],
      after: [
        {
          en: 'Boil or chlorinate drinking water until Mathura civic authorities confirm supply safety.',
          hi: 'प्रशासन द्वारा पुष्टि होने तक पीने का पानी उबालकर या क्लोरीन मिलाकर ही पिएं।',
        },
        {
          en: 'Wait for an electrician to inspect damp wiring before turning main power back on.',
          hi: 'भीगी वायरिंग की जांच इलेक्ट्रीशियन से कराए बिना मुख्य बिजली चालू न करें।',
        },
        {
          en: 'Discard food or medicines that touched floodwater and watch for snakes or insects.',
          hi: 'बाढ़ के पानी से भीगा भोजन या दवा फेंक दें और सांप-कीड़ों से सावधान रहें।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Move to an upper floor or high ground immediately.',
        hi: 'तुरंत ऊपरी मंजिल या ऊंचे स्थान पर जाएं।',
      },
      {
        en: 'Stay out of floodwater and away from power lines.',
        hi: 'बाढ़ के पानी और बिजली के तारों से दूर रहें।',
      },
      {
        en: 'Call 112 or Mathura Control Room (1077) if trapped.',
        hi: 'फंसने पर 112 या मथुरा कंट्रोल रूम (1077) पर कॉल करें।',
      },
    ],
    publisher: 'NDMA + UP SDMA',
    source_title: 'National Disaster Management Guidelines: Management of Floods & UP SDMA Flood Action Plan',
    source_url: 'https://ndma.gov.in/Natural-Hazards/Floods',
    reviewed_on: '2026-01-15',
  },
  {
    id: 'guide-earthquake',
    hazard: 'earthquake',
    title: {
      en: 'Earthquake Drop, Cover & Hold On',
      hi: 'भूकंप सुरक्षा: झुकें, ढकें और पकड़ें',
    },
    summary: {
      en: 'Immediate action for hostels, classrooms, and multi-storey buildings during seismic shaking.',
      hi: 'भूकंप के झटकों के दौरान हॉस्टल, कक्षाओं और बहुमंजिला इमारतों में तुरंत करने योग्य कदम।',
    },
    steps: {
      before: [
        {
          en: 'Keep heavy books and bottles on lower shelves away from your hostel bed.',
          hi: 'भारी किताबें और बोतलें बिस्तर से दूर निचली अलमारियों में रखें।',
        },
        {
          en: 'Identify sturdy desks, interior load-bearing corners, and unobstructed stair exits.',
          hi: 'मजबूत मेज़, भीतरी कोने और बिना रुकावट वाले सीढ़ी मार्ग की पहचान रखें।',
        },
      ],
      during: [
        {
          en: 'DROP onto your hands and knees before shaking knocks you down.',
          hi: 'झटके से गिरने से पहले घुटनों और हाथों के बल नीचे झुकें (DROP)।',
        },
        {
          en: 'COVER your head and neck under a sturdy desk or against an interior wall away from windows.',
          hi: 'खिड़कियों से दूर मजबूत मेज़ के नीचे या भीतरी दीवार के पास सिर और गर्दन ढकें (COVER)।',
        },
        {
          en: 'HOLD ON until shaking stops completely; never use elevators during or right after shaking.',
          hi: 'झटके पूरी तरह रुकने तक पकड़े रहें (HOLD ON); लिफ्ट का उपयोग बिल्कुल न करें।',
        },
        {
          en: 'If outdoors, move into an open ground away from buildings, trees, and overhead cables.',
          hi: 'बाहर होने पर इमारतों, पेड़ों और बिजली के तारों से दूर खुले मैदान में जाएं।',
        },
      ],
      after: [
        {
          en: 'Evacuate calmly using stairs while protecting your head from falling plaster.',
          hi: 'गिरते प्लास्टर से सिर बचाते हुए सीढ़ियों से शांति से बाहर निकलें।',
        },
        {
          en: 'Expect aftershocks and stay outside damaged buildings until cleared by engineers.',
          hi: 'आफ्टरशॉक के लिए सतर्क रहें और जांच होने तक क्षतिग्रस्त इमारतों में प्रवेश न करें।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Drop, Cover your head under a desk, and Hold On.',
        hi: 'नीचे झुकें, मेज़ के नीचे सिर ढकें और मजबूती से पकड़ें।',
      },
      {
        en: 'Stay away from glass windows and never use lifts.',
        hi: 'कांच की खिड़कियों से दूर रहें और लिफ्ट का उपयोग न करें।',
      },
      {
        en: 'Once shaking stops, use stairs to reach an open area.',
        hi: 'झटके रुकने पर सीढ़ियों से खुले स्थान पर जाएं।',
      },
    ],
    publisher: 'NDMA + UP SDMA',
    source_title: 'NDMA Earthquake Preparedness & Drop-Cover-Hold Guidelines',
    source_url: 'https://ndma.gov.in/Natural-Hazards/Earthquakes',
    reviewed_on: '2026-01-15',
  },
  {
    id: 'guide-fire',
    hazard: 'fire',
    title: {
      en: 'Fire Safety & Smoke Evacuation',
      hi: 'अग्नि सुरक्षा और धुएं से निकासी',
    },
    summary: {
      en: 'Preventing and escaping electrical, kitchen, or hostel corridor fires.',
      hi: 'बिजली, रसोई या हॉस्टल गलियारे में आग लगने पर बचाव और सुरक्षित निकासी।',
    },
    steps: {
      before: [
        {
          en: 'Do not overload hostel extension boards or leave irons and heaters unattended.',
          hi: 'हॉस्टल एक्सटेंशन बोर्ड पर अधिक लोड न डालें और हीटर या प्रेस चालू न छोड़ें।',
        },
        {
          en: 'Locate the nearest staircase exit and red fire extinguisher on your floor.',
          hi: 'अपनी मंजिल पर निकटतम सीढ़ी निकास और अग्निशामक यंत्र की जगह जानें।',
        },
      ],
      during: [
        {
          en: 'Alert others loudly, pull the fire alarm if present, and evacuate via stairs immediately.',
          hi: 'जोर से आवाज देकर दूसरों को सचेत करें, अलार्म बजाएं और तुरंत सीढ़ियों से बाहर निकलें।',
        },
        {
          en: 'Stay low to the floor below toxic smoke and cover your nose with a damp cloth.',
          hi: 'धुएं से बचने के लिए फर्श के पास झुककर चलें और गीले कपड़े से नाक ढकें।',
        },
        {
          en: 'Touch closed doors with the back of your hand before opening; if hot, use another exit.',
          hi: 'बंद दरवाजा खोलने से पहले हाथ के पिछले हिस्से से छूकर देखें; गर्म होने पर दूसरा रास्ता चुनें।',
        },
        {
          en: 'If clothes catch fire: Stop, Drop to the ground, and Roll while covering your face.',
          hi: 'कपड़ों में आग लगने पर: रुकें, जमीन पर गिरें और चेहरा ढककर लुढ़कें।',
        },
      ],
      after: [
        {
          en: 'Assemble at the campus open ground and report anyone missing to Fire Services (101) or 112.',
          hi: 'कैंपस के खुले मैदान में एकत्र हों और किसी के लापता होने की सूचना 101 या 112 पर दें।',
        },
        {
          en: 'Do not re-enter the building until fire officers declare it safe.',
          hi: 'फायर अधिकारियों की अनुमति मिलने तक इमारत में वापस न जाएं।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Stay low under smoke and exit via stairs immediately.',
        hi: 'धुएं के नीचे झुककर रहें और तुरंत सीढ़ियों से बाहर निकलें।',
      },
      {
        en: 'Never use elevators; close doors behind you if safe.',
        hi: 'लिफ्ट का उपयोग न करें; सुरक्षित हो तो पीछे दरवाजा बंद करें।',
      },
      {
        en: 'Call Fire (101) or 112 once you reach open air.',
        hi: 'खुली हवा में पहुंचकर फायर (101) या 112 पर कॉल करें।',
      },
    ],
    publisher: 'NDMA + UP SDMA + local fire authority',
    source_title: 'NDMA Fire Safety Guidelines & UP Fire Service Evacuation Manual',
    source_url: 'https://ndma.gov.in/Man-made-Hazards/Fire',
    reviewed_on: '2026-01-12',
  },
  {
    id: 'guide-landslide',
    hazard: 'landslide',
    title: {
      en: 'Landslide & Slope Travel Safety',
      hi: 'भूस्खलन और पहाड़ी यात्रा सुरक्षा',
    },
    summary: {
      en: 'Guidance for students and families travelling in hilly or steep terrain during rain.',
      hi: 'बारिश के दौरान पहाड़ी या ढलान वाले क्षेत्रों में यात्रा करने वालों के लिए सुरक्षा निर्देश।',
    },
    steps: {
      before: [
        {
          en: 'Check IMD rainfall alerts and avoid night travel on steep mountain roads during heavy rain.',
          hi: 'IMD मौसम चेतावनी जांचें और भारी बारिश में पहाड़ी सड़कों पर रात्रि यात्रा से बचें।',
        },
        {
          en: 'Watch for warning signs: new cracks on slopes, leaning trees, or sudden muddy springs.',
          hi: 'खतरे के संकेतों पर ध्यान दें: ढलानों पर नई दरारें, झुकते पेड़ या अचानक गंदा पानी।',
        },
      ],
      during: [
        {
          en: 'Move quickly away from the path of sliding mud or rocks toward stable side ground.',
          hi: 'मलबे या पत्थर गिरने के रास्ते से हटकर मजबूत किनारे वाली जमीन की ओर तुरंत जाएं।',
        },
        {
          en: 'If escape is impossible, curl into a tight ball and shield your head with your arms.',
          hi: 'यदि बाहर निकलना संभव न हो तो सिमट जाएं और दोनों हाथों से सिर बचाएं।',
        },
      ],
      after: [
        {
          en: 'Stay clear of the slide area because secondary slides often follow.',
          hi: 'भूस्खलन क्षेत्र से दूर रहें क्योंकि इसके बाद दोबारा मलबा खिसक सकता है।',
        },
        {
          en: 'Report blocked roads or injured people to local police and 112 immediately.',
          hi: 'बंद सड़कों या घायलों की सूचना तुरंत स्थानीय पुलिस और 112 को दें।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Move sideways out of the debris path immediately.',
        hi: 'मलबे के रास्ते से तुरंत किनारे की ओर हटें।',
      },
      {
        en: 'Shield your head and neck from falling rocks.',
        hi: 'गिरते पत्थरों से अपने सिर और गर्दन को बचाएं।',
      },
      {
        en: 'Stay away from the slope and call 112 for rescue.',
        hi: 'ढलान से दूर रहें और सहायता के लिए 112 पर कॉल करें।',
      },
    ],
    publisher: 'NDMA + UP SDMA',
    source_title: 'NDMA Landslide Risk Reduction & Hill Travel Advisory',
    source_url: 'https://ndma.gov.in/Natural-Hazards/Landslides',
    reviewed_on: '2026-01-10',
  },
  {
    id: 'guide-cyclone',
    hazard: 'cyclone',
    title: {
      en: 'Cyclone & Severe Windstorm Safety',
      hi: 'चक्रवात और तेज़ आंधी सुरक्षा',
    },
    summary: {
      en: 'Protective actions against destructive winds, flying debris, and storm warnings.',
      hi: 'तेज़ हवाओं, उड़ते मलबे और तूफान की चेतावनियों से बचाव के निर्देश।',
    },
    steps: {
      before: [
        {
          en: 'Monitor IMD cyclone bulletins and secure loose balcony pots, clotheslines, and tin sheets.',
          hi: 'IMD बुलेटिन देखें और बालकनी के गमले, कपड़े या ढीली चादरें सुरक्षित अंदर रखें।',
        },
        {
          en: 'Store drinking water and non-perishable dry rations for at least 72 hours.',
          hi: 'कम से कम 72 घंटों के लिए पीने का पानी और सूखा भोजन सहेज कर रखें।',
        },
      ],
      during: [
        {
          en: 'Stay indoors in a small interior room away from glass windows and doors.',
          hi: 'कांच की खिड़कियों और दरवाजों से दूर घर के भीतरी हिस्से में रहें।',
        },
        {
          en: 'Do not step outside during a sudden calm — the storm eye passes quickly and winds return.',
          hi: 'अचानक हवा थमने पर बाहर न निकलें — तूफान की आंख गुजरने के बाद तेज़ हवा फिर लौट सकती है।',
        },
      ],
      after: [
        {
          en: 'Avoid dangling power lines, uprooted trees, and flooded streets until officials issue all-clear.',
          hi: 'सरकारी पुष्टि होने तक लटकते बिजली तारों, उखड़े पेड़ों और जलभराव वाली सड़कों से बचें।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Stay inside an interior room away from glass windows.',
        hi: 'खिड़कियों से दूर घर के भीतरी कमरे में सुरक्षित रहें।',
      },
      {
        en: 'Unplug appliances and wait out any temporary calm.',
        hi: 'बिजली उपकरण बंद करें और अस्थायी शांति में बाहर न निकलें।',
      },
      {
        en: 'Call 112 if your shelter is damaged or someone is hurt.',
        hi: 'आश्रय क्षतिग्रस्त होने या चोट लगने पर 112 पर कॉल करें।',
      },
    ],
    publisher: 'IMD',
    source_title: 'India Meteorological Department Cyclone & Severe Weather Guidelines',
    source_url: 'https://mausam.imd.gov.in/',
    reviewed_on: '2026-01-14',
  },
  {
    id: 'guide-others',
    hazard: 'others',
    title: {
      en: 'Heatwave & Extreme Weather Safety',
      hi: 'लू (हीटवेव) और भीषण गर्मी सुरक्षा',
    },
    summary: {
      en: 'Essential heatwave protection for Mathura summers, outdoor commutes, and campus life.',
      hi: 'मथुरा की गर्मी, खुले में आवाजाही और कैंपस जीवन के लिए लू से बचाव के आवश्यक नियम।',
    },
    steps: {
      before: [
        {
          en: 'Carry a water bottle, ORS sachet, and light cotton cap before stepping out.',
          hi: 'बाहर निकलने से पहले पानी की बोतल, ORS पैकेट और सूती टोपी या गमछा साथ रखें।',
        },
        {
          en: 'Check IMD heatwave alerts and schedule outdoor travel before 11 AM or after 4 PM.',
          hi: 'IMD लू चेतावनी देखें और सुबह 11 से शाम 4 बजे के बीच धूप में निकलने से बचें।',
        },
      ],
      during: [
        {
          en: 'Drink water every 20–30 minutes even if you do not feel thirsty; use ORS or buttermilk.',
          hi: 'प्यास न लगने पर भी हर 20–30 मिनट में पानी, ORS या छाछ पिएं।',
        },
        {
          en: 'Wear loose, light-coloured cotton clothes and rest in shaded or cooled rooms.',
          hi: 'ढीले, हल्के रंग के सूती कपड़े पहनें और छायादार या ठंडे स्थान पर आराम करें।',
        },
        {
          en: 'If someone feels dizzy or hot, move them to shade, cool with water, and get medical help.',
          hi: 'चक्कर या घबराहट होने पर व्यक्ति को छाया में ले जाएं, ठंडे पानी से पोंछें और चिकित्सा मदद लें।',
        },
      ],
      after: [
        {
          en: 'Continue hydrating into the evening and monitor roommates or elderly neighbours for heat fatigue.',
          hi: 'शाम को भी पानी पीते रहें और रूममेट्स या बुजुर्ग पड़ोसियों के स्वास्थ्य का ध्यान रखें।',
        },
      ],
    },
    panicSteps: [
      {
        en: 'Move the person to shade or a cool room immediately.',
        hi: 'प्रभावित व्यक्ति को तुरंत छाया या ठंडे कमरे में ले जाएं।',
      },
      {
        en: 'Loosen tight clothes and cool neck and wrists with wet cloths.',
        hi: 'तंग कपड़े ढीले करें और गीले कपड़े से गर्दन व कलाई ठंडी करें।',
      },
      {
        en: 'Call Ambulance (108) or 112 if fainting or high fever occurs.',
        hi: 'बेहोशी या तेज़ बुखार होने पर एम्बुलेंस (108) या 112 पर कॉल करें।',
      },
    ],
    publisher: 'UP SDMA + IMD',
    source_title: 'UP SDMA Heatwave Action Guidelines & IMD Heat Advisory',
    source_url: 'https://upsdma.up.nic.in/',
    reviewed_on: '2026-01-16',
  },
];

export const SOURCES_MAPPING_REGISTRY: SourceMappingRow[] = [
  {
    id: 'src-flood',
    topic: 'Flood preparedness instructions',
    topicHi: 'बाढ़ तैयारी निर्देश',
    publisher: 'NDMA + UP SDMA',
    documentTitle: 'Management of Floods & UP SDMA Flood Action Plan',
    documentTitleHi: 'बाढ़ प्रबंधन और यूपी एसडीएमए बाढ़ कार्य योजना',
    url: 'https://ndma.gov.in/Natural-Hazards/Floods',
    reviewedOn: '2026-01-15',
    requiresInternetNote: 'Opens official NDMA portal in a new tab.',
  },
  {
    id: 'src-cwc',
    topic: 'Flood forecasts and water levels',
    topicHi: 'बाढ़ पूर्वानुमान और जल स्तर',
    publisher: 'CWC',
    documentTitle: 'Central Water Commission Flood Forecast Monitoring Portal',
    documentTitleHi: 'केंद्रीय जल आयोग बाढ़ पूर्वानुमान पोर्टल',
    url: 'https://ffs.india-water.gov.in/',
    reviewedOn: '2026-01-15',
    requiresInternetNote: 'No public unauthenticated feed; opens official CWC page.',
  },
  {
    id: 'src-imd',
    topic: 'Weather and rainfall warnings',
    topicHi: 'मौसम और वर्षा चेतावनी',
    publisher: 'IMD',
    documentTitle: 'India Meteorological Department District & Nowcast Warnings',
    documentTitleHi: 'भारत मौसम विज्ञान विभाग जिला और नाउकास्ट चेतावनी',
    url: 'https://mausam.imd.gov.in/',
    reviewedOn: '2026-01-14',
    requiresInternetNote: 'Opens official IMD weather portal.',
  },
  {
    id: 'src-heatwave',
    topic: 'Heatwave guidelines',
    topicHi: 'लू (हीटवेव) दिशानिर्देश',
    publisher: 'UP SDMA + IMD',
    documentTitle: 'UP SDMA Heatwave Action Guidelines & IMD Advisory',
    documentTitleHi: 'यूपी एसडीएमए हीटवेव दिशानिर्देश और आईएमडी सलाह',
    url: 'https://upsdma.up.nic.in/',
    reviewedOn: '2026-01-16',
    requiresInternetNote: 'Opens UP SDMA official guidelines.',
  },
  {
    id: 'src-eq',
    topic: 'Earthquake guidelines',
    topicHi: 'भूकंप दिशानिर्देश',
    publisher: 'NDMA + UP SDMA',
    documentTitle: 'NDMA Earthquake Preparedness & Drop-Cover-Hold Manual',
    documentTitleHi: 'एनडीएमए भूकंप तैयारी और सुरक्षा पुस्तिका',
    url: 'https://ndma.gov.in/Natural-Hazards/Earthquakes',
    reviewedOn: '2026-01-15',
    requiresInternetNote: 'Opens official NDMA earthquake guide.',
  },
  {
    id: 'src-fire',
    topic: 'Fire safety',
    topicHi: 'अग्नि सुरक्षा',
    publisher: 'NDMA + UP SDMA + local fire authority',
    documentTitle: 'Fire Safety & Building Evacuation Standards',
    documentTitleHi: 'अग्नि सुरक्षा और भवन निकासी मानक',
    url: 'https://ndma.gov.in/Man-made-Hazards/Fire',
    reviewedOn: '2026-01-12',
    requiresInternetNote: 'Opens NDMA fire safety instructions.',
  },
  {
    id: 'src-mathura',
    topic: 'Local disaster information',
    topicHi: 'स्थानीय आपदा जानकारी',
    publisher: 'Mathura District Administration',
    documentTitle: 'Mathura District Disaster Management & Relief Notices',
    documentTitleHi: 'मथुरा जिला आपदा प्रबंधन एवं राहत सूचनाएं',
    url: 'https://mathura.nic.in/',
    reviewedOn: '2026-01-15',
    requiresInternetNote: 'Opens official Mathura NIC district portal.',
  },
  {
    id: 'src-112',
    topic: 'National emergency number',
    topicHi: 'राष्ट्रीय आपातकालीन नंबर',
    publisher: 'MHA (112)',
    documentTitle: 'Emergency Response Support System (ERSS - 112 India)',
    documentTitleHi: 'आपातकालीन प्रतिक्रिया सहायता प्रणाली (ERSS - 112 भारत)',
    url: 'https://112.gov.in/',
    reviewedOn: '2026-01-10',
    requiresInternetNote: '112 calling works offline; website link needs internet.',
  },
  {
    id: 'src-gla',
    topic: 'Campus emergency contacts',
    topicHi: 'कैंपस आपातकालीन संपर्क',
    publisher: 'GLA University administration',
    documentTitle: 'GLA University Mathura Campus Safety & Medical Desk Directory',
    documentTitleHi: 'जीएलए विश्वविद्यालय मथुरा कैंपस सुरक्षा और चिकित्सा निर्देशिका',
    url: 'https://www.gla.ac.in/',
    reviewedOn: '2026-01-16',
    requiresInternetNote: 'Campus phone numbers work offline; university portal needs internet.',
  },
  {
    id: 'src-sachet',
    topic: 'Live disaster alerts',
    topicHi: 'लाइव आपदा अलर्ट',
    publisher: 'NDMA SACHET',
    documentTitle: 'National Disaster Alert Portal (CAP-SACHET)',
    documentTitleHi: 'राष्ट्रीय आपदा चेतावनी पोर्टल (CAP-SACHET)',
    url: 'https://sachet.ndma.gov.in/',
    reviewedOn: '2026-01-16',
    requiresInternetNote: 'Requires internet for live geo-targeted CAP alerts.',
  },
];

export const OFFICIAL_CONTACTS_SEED: ContactItem[] = [
  {
    id: 'off-112',
    user_id: 'official',
    label: 'National Emergency (Police / Fire / Rescue)',
    labelHi: 'राष्ट्रीय आपातकाल (पुलिस / फायर / बचाव)',
    phone: '112',
    is_official: true,
    category: 'national',
    source: 'MHA (112)',
    reviewed_on: '2026-01-10',
    updated_at: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'off-108',
    user_id: 'official',
    label: 'Ambulance (Emergency Medical Service)',
    labelHi: 'एम्बुलेंस (आपातकालीन चिकित्सा सेवा)',
    phone: '108',
    is_official: true,
    category: 'medical',
    source: 'MHA (112) / UP Health',
    reviewed_on: '2026-01-10',
    updated_at: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'off-101',
    user_id: 'official',
    label: 'Fire Brigade (UP Fire Service)',
    labelHi: 'फायर ब्रिगेड (उत्तर प्रदेश अग्निशमन सेवा)',
    phone: '101',
    is_official: true,
    category: 'fire',
    source: 'NDMA + UP SDMA + local fire authority',
    reviewed_on: '2026-01-12',
    updated_at: '2026-01-12T00:00:00.000Z',
  },
  {
    id: 'off-1077',
    user_id: 'official',
    label: 'Mathura District Disaster Control Room',
    labelHi: 'मथुरा जिला आपदा नियंत्रण कक्ष',
    phone: '1077',
    is_official: true,
    category: 'disaster',
    source: 'Mathura District Administration',
    reviewed_on: '2026-01-15',
    updated_at: '2026-01-15T00:00:00.000Z',
  },
  {
    id: 'off-1070',
    user_id: 'official',
    label: 'UP State Disaster Management Helpline',
    labelHi: 'यूपी राज्य आपदा प्रबंधन हेल्पलाइन',
    phone: '1070',
    is_official: true,
    category: 'disaster',
    source: 'NDMA + UP SDMA',
    reviewed_on: '2026-01-15',
    updated_at: '2026-01-15T00:00:00.000Z',
  },
  {
    id: 'off-gla-sec',
    user_id: 'official',
    label: 'GLA University Campus Security Desk',
    labelHi: 'जीएलए विश्वविद्यालय कैंपस सुरक्षा डेस्क',
    phone: '+915662250900',
    is_official: true,
    category: 'campus',
    source: 'GLA University administration',
    reviewed_on: '2026-01-16',
    updated_at: '2026-01-16T00:00:00.000Z',
  },
  {
    id: 'off-gla-med',
    user_id: 'official',
    label: 'GLA University Medical & Hostel Aid',
    labelHi: 'जीएलए विश्वविद्यालय चिकित्सा एवं हॉस्टल सहायता',
    phone: '+915662250909',
    is_official: true,
    category: 'campus',
    source: 'GLA University administration',
    reviewed_on: '2026-01-16',
    updated_at: '2026-01-16T00:00:00.000Z',
  },
];

export const INITIAL_PERSONAL_CONTACTS: ContactItem[] = [
  {
    id: 'per-1',
    user_id: 'local-user',
    label: 'Hostel Block Warden',
    phone: '+919876543210',
    is_official: false,
    category: 'personal',
    updated_at: '2026-01-16T09:00:00.000Z',
  },
];

export const INITIAL_CHECKLIST_ITEMS: ChecklistItem[] = REVIEWED_GUIDES.flatMap(
  (guide) => {
    const combined = [...guide.steps.before, ...guide.steps.during.slice(0, 2)];
    return combined.map((step, idx) => ({
      id: `chk-${guide.hazard}-${idx + 1}`,
      user_id: 'local-user',
      guide_id: guide.id,
      hazard: guide.hazard,
      label: step.en,
      labelHi: step.hi,
      completed: idx === 0 && guide.hazard === 'flood',
      is_custom: false,
      sort_order: idx + 1,
      updated_at: '2026-01-16T09:00:00.000Z',
    }));
  }
);

function offsetDaysISO(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

export const INITIAL_KIT_ITEMS: KitItem[] = [
  {
    id: 'kit-1',
    user_id: 'local-user',
    name: 'ORS & First-Aid Antiseptic',
    quantity: 4,
    expiry: offsetDaysISO(-10), // Expired
    updated_at: '2026-01-16T09:00:00.000Z',
  },
  {
    id: 'kit-2',
    user_id: 'local-user',
    name: 'Drinking Water (2L sealed)',
    quantity: 6,
    expiry: offsetDaysISO(14), // Expiring soon (within 30 days)
    updated_at: '2026-01-16T09:00:00.000Z',
  },
  {
    id: 'kit-3',
    user_id: 'local-user',
    name: 'Dry Biscuits & Energy Bars',
    quantity: 5,
    expiry: offsetDaysISO(120), // OK
    updated_at: '2026-01-16T09:00:00.000Z',
  },
  {
    id: 'kit-4',
    user_id: 'local-user',
    name: 'LED Torch & Whistle',
    quantity: 2,
    expiry: null, // Non-perishable
    updated_at: '2026-01-16T09:00:00.000Z',
  },
];

export const MATHURA_SHELTERS: ShelterRecord[] = [
  {
    id: 'sh-gla',
    name: 'GLA University Auditorium & High-Plinth Hall',
    nameHi: 'जीएलए विश्वविद्यालय सभागार एवं ऊंचा हॉल',
    area: 'Chaumuhan, NH-19, Mathura',
    distanceKm: 0.4,
    capacity: 600,
    lat: 27.6057,
    lng: 77.5933,
    source: 'GLA University administration',
    reviewedOn: '2026-01-16',
  },
  {
    id: 'sh-chaumuhan',
    name: 'Chaumuhan Community Relief Centre',
    nameHi: 'चौमुहां सामुदायिक राहत केंद्र',
    area: 'Chaumuhan Block, Mathura',
    distanceKm: 3.2,
    capacity: 350,
    lat: 27.6285,
    lng: 77.5681,
    source: 'Mathura District Administration',
    reviewedOn: '2026-01-15',
  },
  {
    id: 'sh-vrindavan',
    name: 'Vrindavan Municipal Shelter Ground',
    nameHi: 'वृंदावन नगर पालिका आश्रय स्थल',
    area: 'Vrindavan Road, Mathura',
    distanceKm: 11.4,
    capacity: 500,
    lat: 27.565,
    lng: 77.6593,
    source: 'Mathura District Administration',
    reviewedOn: '2026-01-15',
  },
  {
    id: 'sh-collectorate',
    name: 'Mathura Sadar Relief & Medical Camp',
    nameHi: 'मथुरा सदर राहत एवं चिकित्सा शिविर',
    area: 'Civil Lines, Mathura',
    distanceKm: 16.8,
    capacity: 800,
    lat: 27.4924,
    lng: 77.6737,
    source: 'Mathura District Administration',
    reviewedOn: '2026-01-15',
  },
];

export const OFFICIAL_ALERT_LINKS: AlertFeedItem[] = [
  {
    id: 'al-sachet-in',
    scope: 'country',
    title: {
      en: 'NDMA SACHET National CAP Disaster Alerts',
      hi: 'NDMA सचेत राष्ट्रीय आपदा चेतावनी पोर्टल',
    },
    issuer: 'NDMA SACHET',
    severity: 'advisory',
    issuedAt: 'Official Live Portal',
    sourceUrl: 'https://sachet.ndma.gov.in/',
  },
  {
    id: 'al-imd-in',
    scope: 'country',
    title: {
      en: 'IMD All-India Rainfall & Heatwave Bulletins',
      hi: 'IMD अखिल भारतीय वर्षा एवं हीटवेव बुलेटिन',
    },
    issuer: 'IMD',
    severity: 'advisory',
    issuedAt: 'Official Live Portal',
    sourceUrl: 'https://mausam.imd.gov.in/',
  },
  {
    id: 'al-upsdma',
    scope: 'state',
    title: {
      en: 'Uttar Pradesh State Disaster Advisories & Helplines',
      hi: 'उत्तर प्रदेश राज्य आपदा सलाह एवं हेल्पलाइन',
    },
    issuer: 'UP SDMA',
    severity: 'advisory',
    issuedAt: 'Official Live Portal',
    sourceUrl: 'https://upsdma.up.nic.in/',
  },
  {
    id: 'al-cwc-yamuna',
    scope: 'district',
    title: {
      en: 'CWC Yamuna Basin Flood Forecast (Mathura / Prayag Ghat)',
      hi: 'CWC यमुना बेसिन बाढ़ पूर्वानुमान (मथुरा / प्रयाग घाट)',
    },
    issuer: 'CWC',
    severity: 'warning',
    issuedAt: 'Official Live Portal',
    sourceUrl: 'https://ffs.india-water.gov.in/',
  },
  {
    id: 'al-mathura-nic',
    scope: 'district',
    title: {
      en: 'Mathura District Administration Relief & Shelter Updates',
      hi: 'मथुरा जिला प्रशासन राहत एवं आश्रय सूचनाएं',
    },
    issuer: 'Mathura District Administration',
    severity: 'advisory',
    issuedAt: 'Official Live Portal',
    sourceUrl: 'https://mathura.nic.in/',
  },
];

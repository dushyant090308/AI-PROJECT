import type { HazardId, Language } from '../types';

export const HAZARD_META: Record<
  HazardId,
  { en: string; hi: string; subtitleEn: string; subtitleHi: string }
> = {
  flood: {
    en: 'Flood',
    hi: 'बाढ़',
    subtitleEn: 'Yamuna & monsoon waterlogging',
    subtitleHi: 'यमुना और मानसून जलभराव',
  },
  earthquake: {
    en: 'Earthquake',
    hi: 'भूकंप',
    subtitleEn: 'Drop, cover, and hold on',
    subtitleHi: 'झुकें, ढकें और पकड़ें',
  },
  fire: {
    en: 'Fire',
    hi: 'आग',
    subtitleEn: 'Hostel, kitchen & electrical safety',
    subtitleHi: 'हॉस्टल, रसोई और बिजली सुरक्षा',
  },
  landslide: {
    en: 'Landslide',
    hi: 'भूस्खलन',
    subtitleEn: 'Hill travel & slope warnings',
    subtitleHi: 'पहाड़ी यात्रा और ढलान चेतावनी',
  },
  cyclone: {
    en: 'Cyclone',
    hi: 'चक्रवात',
    subtitleEn: 'High winds & storm surges',
    subtitleHi: 'तेज़ हवाएं और तूफान',
  },
  others: {
    en: 'Others',
    hi: 'अन्य',
    subtitleEn: 'Heatwave & severe weather',
    subtitleHi: 'लू (हीटवेव) और भीषण मौसम',
  },
};

export const UI_COPY: Record<
  Language,
  {
    appName: string;
    regionTag: string;
    nav: {
      prepare: string;
      hazard: string;
      checklist: string;
      kit: string;
      contacts: string;
      sources: string;
    };
    navShort: {
      prepare: string;
      hazard: string;
      checklist: string;
      kit: string;
      contacts: string;
      sources: string;
    };
    global: {
      sos: string;
      sosHoldHint: string;
      panicMode: string;
      exitPanic: string;
      panicTitle: string;
      call112: string;
      readAloud: string;
      stopReading: string;
      voiceControl: string;
      voiceControlListening: string;
      voiceControlStop: string;
      voiceControlHint: string;
      voiceControlUnsupported: string;
      voiceControlDenied: string;
      voiceLastCommand: string;
      accessibility: string;
      textSize: string;
      languageLabel: string;
      displayOptions: string;
      highContrast: string;
      reduceMotion: string;
      online: string;
      offline: string;
      needsInternet: string;
      retry: string;
      loadingText: string;
      errorTitle: string;
      errorBody: string;
      emptyTitle: string;
      emptyBody: string;
      speechUnsupported: string;
      save: string;
      cancel: string;
      edit: string;
      delete: string;
      add: string;
      close: string;
      hideBar: string;
      showBar: string;
      backToPrepare: string;
      menuLabel: string;
      menuSectionTitle: string;
    };
    prepare: {
      heading: string;
      subheading: string;
      selectHazard: string;
      tabs: {
        guide: string;
        calm: string;
        ask: string;
        map: string;
      };
      before: string;
      during: string;
      after: string;
      publisher: string;
      reviewedOn: string;
      openSource: string;
      addToChecklist: string;
      addedToChecklist: string;
      calm: {
        title: string;
        subtitle: string;
        threeLinesTitle: string;
        threeLines: [string, string, string];
        breathingTitle: string;
        startBreathing: string;
        stopBreathing: string;
        phases: {
          inhale: string;
          hold: string;
          exhale: string;
          rest: string;
        };
        groundingTitle: string;
        groundingSteps: string[];
      };
      ask: {
        modeBadge: string;
        title: string;
        subtitle: string;
        placeholder: string;
        askBtn: string;
        voiceAskBtn: string;
        sampleLabel: string;
        samples: string[];
        citationPrefix: string;
        offlineMessage: string;
        privacyNotice: string;
        loadingAnswer: string;
        errorAnswer: string;
      };
      map: {
        title: string;
        subtitle: string;
        views: {
          country: string;
          state: string;
          district: string;
        };
        nearMeBtn: string;
        locationReasonTitle: string;
        locationReasonBody: string;
        allowLocation: string;
        locationDenied: string;
        alertsHeading: string;
        sheltersHeading: string;
        directions: string;
        capacityLabel: string;
        offlineTilesNotice: string;
        cachedLabel: string;
      };
      dashboard: {
        sectionHeading: string;
        greetingNamed: (name: string) => string;
        greetingDefault: string;
        liveUpdates: string;
        offlineCached: string;
        dismissAlert: string;
        viewDetails: string;
        humidity: string;
        windSpeed: string;
        visibility: string;
        locationLabel: string;
        weatherLoading: string;
        weatherOffline: string;
        weatherConditions: {
          clear: string;
          partlyCloudy: string;
          fog: string;
          rain: string;
          heavyRain: string;
          storm: string;
        };
        riskMapTitle: string;
        viewFullMap: string;
        riskZoneNote: string;
        riskLevels: {
          low: string;
          moderate: string;
          high: string;
          severe: string;
        };
        scoreTitle: string;
        scoreWell: string;
        scoreModerate: string;
        scoreNeedsWork: string;
        scoreSummary: (done: number, total: number, kitValid: number, kitTotal: number) => string;
        viewTips: string;
        riskMapParts: {
          country: string;
          state: string;
          district: string;
        };
        selectState: string;
        hoverHint: string;
        occurredOn: string;
        severityLabel: string;
        sourceLabel: string;
        writtenWorks: {
          title: string;
          subtitle: string;
          mapGuideTitle: string;
          mapGuideBody: string;
          rulesTitle: string;
          rules: Array<{ heading: string; detail: string }>;
          quickJumpTitle: string;
          openHazardsBtn: string;
          openChecklistBtn: string;
          openKitBtn: string;
          openSourcesBtn: string;
          sourceFooter: string;
        };
      };
    };
    checklist: {
      heading: string;
      subheading: string;
      progressOf: (done: number, total: number) => string;
      doneLabel: string;
      notDoneLabel: string;
      addPlaceholder: string;
      addButton: string;
      validationEmpty: string;
      validationLength: string;
      voiceTitle: string;
      voiceExamples: string;
      voiceListening: string;
      voiceStart: string;
      voiceStop: string;
      voiceHeard: string;
      voiceUnsupported: string;
      quickActionsTitle: string;
      markNextDone: string;
      readNextItem: string;
      resetFilterEmpty: string;
    };
    kit: {
      heading: string;
      subheading: string;
      summaryBanner: (expired: number, expiringSoon: number) => string;
      allOkBanner: string;
      addHeading: string;
      nameLabel: string;
      namePlaceholder: string;
      qtyLabel: string;
      expiryLabel: string;
      expiryHint: string;
      saveItem: string;
      updateItem: string;
      statusExpired: string;
      statusExpiringSoon: string;
      statusOk: string;
      noExpiry: string;
      expiresOn: string;
      validationName: string;
      validationQty: string;
      validationDate: string;
    };
    kitBag: {
      selectDisaster: string;
      outsideLabel: string;
      tapHint: string;
      bagLabel: string;
      unzippedStatus: string;
      zippingStatus: string;
      zippedStatus: string;
      packedCount: (packed: number, total: number) => string;
      inBagStatus: string;
      unzipResetBtn: string;
      completeNotice: string;
    };
    contacts: {
      heading: string;
      subheading: string;
      officialHeading: string;
      officialSubheading: string;
      personalHeading: string;
      personalSubheading: string;
      addHeading: string;
      labelField: string;
      labelPlaceholder: string;
      phoneField: string;
      phonePlaceholder: string;
      callNow: string;
      readOnlyTag: string;
      validationLabel: string;
      validationPhone: string;
      sosSettingsTitle: string;
      sosHoldLabel: string;
      sosTripleSLabel: string;
      sosShakeLabel: string;
      openSosNow: string;
    };
    sosSheet: {
      title: string;
      subtitle: string;
      triggeredBy: string;
      personalFirst: string;
      noPersonal: string;
      officialEmergency: string;
      prepareSms: string;
      includeLocation: string;
      locationUnavailable: string;
      smsPreviewLabel: string;
      openSmsApp: string;
    };
    sources: {
      heading: string;
      subheading: string;
      tableHeading: string;
      topicCol: string;
      publisherCol: string;
      recordsHeading: string;
      reviewedOnLabel: string;
      visitOfficial: string;
      offlineNotice: string;
    };
    demo: {
      buttonLabel: string;
      title: string;
      networkLabel: string;
      listStateLabel: string;
      states: {
        normal: string;
        loading: string;
        error: string;
        empty: string;
      };
      resetDb: string;
      resetSuccess: string;
    };
    sync: {
      signInBtn: string;
      signingIn: string;
      syncNowBtn: string;
      signOutBtn: string;
      localOnly: string;
      syncing: string;
      synced: string;
      syncError: string;
      needsInternetSync: string;
      signInCancelled: string;
      popupBlocked: string;
      signInFailed: string;
    };
    notifications: {
      barLabel: string;
      panelTitle: string;
      unreadCount: (count: number) => string;
      allCaughtUp: string;
      filterAll: string;
      filterUnread: string;
      markAllRead: string;
      checkUpdates: string;
      checking: string;
      emptyAll: string;
      emptyUnread: string;
      unreadTag: string;
      liveTag: string;
      popupKicker: string;
      readClearly: string;
      dismissPopup: string;
      whatHappened: string;
      safetyActionTitle: string;
      openSafetyGuide: string;
      openOfficialLink: string;
      sourceRegionLabel: (source: string) => string;
      offlineNotice: string;
      severities: {
        advisory: string;
        watch: string;
        warning: string;
        severe: string;
      };
    };
  }
> = {
  en: {
    appName: 'Disaster Preparedness Assistant',
    regionTag: 'GLA University · Mathura, Uttar Pradesh',
    nav: {
      prepare: 'Prepare',
      hazard: 'Hazard',
      checklist: 'My Checklist',
      kit: 'Emergency Kit',
      contacts: 'Contacts',
      sources: 'Sources',
    },
    navShort: {
      prepare: 'Prepare',
      hazard: 'Hazard',
      checklist: 'Checklist',
      kit: 'Kit',
      contacts: 'Contacts',
      sources: 'Sources',
    },
    global: {
      sos: 'SOS',
      sosHoldHint: 'Hold 2s or tap for SOS',
      panicMode: 'Panic Mode',
      exitPanic: 'Exit Panic Mode',
      panicTitle: 'Stay Calm. Follow These 3 Steps.',
      call112: 'Call 112 Now',
      readAloud: 'Read Aloud',
      stopReading: 'Stop Reading',
      voiceControl: 'Voice Control',
      voiceControlListening: 'Voice Control On · Listening…',
      voiceControlStop: 'Stop Voice Control',
      voiceControlHint:
        'Say: "Open Checklist", "Flood", "Panic Mode", "SOS", "Read Aloud", "Hindi", "Scroll down"',
      voiceControlUnsupported:
        'Voice control is not supported in this browser.',
      voiceControlDenied:
        'Microphone permission was denied. Allow mic access to use voice control.',
      voiceLastCommand: 'Voice',
      accessibility: 'Accessibility',
      textSize: 'Text Size',
      languageLabel: 'Language',
      displayOptions: 'Display',
      highContrast: 'High Contrast',
      reduceMotion: 'Reduce Motion',
      online: 'Online',
      offline: 'Offline',
      needsInternet: 'Needs internet',
      retry: 'Retry',
      loadingText: 'Loading saved records from device storage...',
      errorTitle: 'Could not load this list right now',
      errorBody:
        'Your saved records are safe on this device. Tap Retry to try again.',
      emptyTitle: 'Nothing added here yet',
      emptyBody: 'Add your first entry below or restore reviewed guide items.',
      speechUnsupported:
        'Read-aloud is not supported in this browser. All text remains visible on screen.',
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      add: 'Add',
      close: 'Close',
      hideBar: 'Hide Bar',
      showBar: 'Tools',
      backToPrepare: 'Back',
      menuLabel: 'Menu',
      menuSectionTitle: 'Jump to Section',
    },
    prepare: {
      heading: 'Prepare & Stay Calm',
      subheading:
        'Reviewed official safety guides cached offline for Mathura and national hazards.',
      selectHazard: 'Choose a hazard',
      tabs: {
        guide: 'Guide',
        calm: 'Stay Calm',
        ask: 'Ask',
        map: 'Map & Shelters',
      },
      before: 'Before',
      during: 'During',
      after: 'After',
      publisher: 'Publisher',
      reviewedOn: 'Reviewed on',
      openSource: 'Open official source',
      addToChecklist: 'Add these steps to My Checklist',
      addedToChecklist: 'Added to My Checklist',
      calm: {
        title: 'Stay Calm & Ground Yourself',
        subtitle:
          'Use steady breathing first so you can read and act safely.',
        threeLinesTitle: 'Three simple instructions right now',
        threeLines: [
          '1. Pause for four slow breaths before moving.',
          '2. Move to a safe spot away from glass, water, or wires.',
          '3. Keep your phone close and call 112 if anyone is in danger.',
        ],
        breathingTitle: 'Guided Box Breathing (4-4-4-4)',
        startBreathing: 'Start Breathing Timer',
        stopBreathing: 'Stop Timer',
        phases: {
          inhale: 'Breathe in slowly (4s)',
          hold: 'Hold gently (4s)',
          exhale: 'Breathe out slowly (4s)',
          rest: 'Rest shoulders (4s)',
        },
        groundingTitle: '5-4-3-2-1 Grounding Exercise',
        groundingSteps: [
          '5 things you can see around you right now.',
          '4 steady surfaces you can touch (chair, wall, floor).',
          '3 calm or everyday sounds you can hear.',
          '2 familiar smells or fresh air breaths.',
          '1 clear next safety step you will take now.',
        ],
      },
      ask: {
        modeBadge: 'MOCK - not AI',
        title: 'Ask About Reviewed Guides',
        subtitle:
          'Matches your question strictly against reviewed official guides stored in the app. No personal data is sent.',
        placeholder: 'Example: What should I do during a flood?',
        askBtn: 'Get Reviewed Answer',
        voiceAskBtn: 'Speak Question',
        sampleLabel: 'Try a test question',
        samples: [
          'What should I do during a flood?',
          'How do I stay safe in an earthquake?',
          'Who won the cricket match?',
        ],
        citationPrefix: 'Source cited',
        offlineMessage:
          'Needs internet: Live AI question answering requires a connection. Open the Guide tab to read cached steps offline.',
        privacyNotice:
          'Personal details like phone numbers or names are stripped automatically.',
        loadingAnswer: 'Checking reviewed official guides...',
        errorAnswer: 'Could not get an answer right now. Please tap Retry or call 112.',
      },
      map: {
        title: 'Alerts, Map & Shelters',
        subtitle:
          'Official alert feeds and reviewed Mathura District shelter locations.',
        views: {
          country: 'Country (India)',
          state: 'State (Uttar Pradesh)',
          district: 'District / Near Me (Mathura)',
        },
        nearMeBtn: 'Near me',
        locationReasonTitle: 'Why we ask for your location',
        locationReasonBody:
          'Your device location is used only to sort nearby Mathura shelters by distance and open map directions. It is never stored on a server.',
        allowLocation: 'Allow Location for Near Me',
        locationDenied:
          'Location permission was declined or unavailable. Showing Mathura campus baseline distances.',
        alertsHeading: 'Latest Official Alerts',
        sheltersHeading: 'Reviewed Shelters Sorted by Distance',
        directions: 'Directions',
        capacityLabel: 'Capacity',
        offlineTilesNotice:
          'Needs internet for live alerts and interactive map tiles. Cached shelter list remains visible offline.',
        cachedLabel: 'Cached on device · Last updated',
      },
      dashboard: {
        sectionHeading: 'Disaster Trends',
        greetingNamed: (name) => `Hello, ${name}!`,
        greetingDefault: 'Stay ready. Stay calm.',
        liveUpdates: 'Live Updates',
        offlineCached: 'Offline Mode',
        dismissAlert: 'Dismiss alert',
        viewDetails: 'View Details',
        humidity: 'Humidity',
        windSpeed: 'Wind Speed',
        visibility: 'Visibility',
        locationLabel: 'Mathura, UP (GLA Campus)',
        weatherLoading: 'Fetching weather...',
        weatherOffline: 'Needs internet for live weather',
        weatherConditions: {
          clear: 'Clear Sky',
          partlyCloudy: 'Partly Cloudy',
          fog: 'Mist / Fog',
          rain: 'Light Rain',
          heavyRain: 'Heavy Rain',
          storm: 'Thunderstorm',
        },
        riskMapTitle: 'Disaster Risk Map',
        viewFullMap: 'View Full Map',
        riskZoneNote: 'Mathura District & Yamuna Basin',
        riskLevels: {
          low: 'Low',
          moderate: 'Moderate',
          high: 'High',
          severe: 'Severe',
        },
        scoreTitle: 'Your Preparedness Score',
        scoreWell: 'Well Prepared!',
        scoreModerate: 'Getting Ready',
        scoreNeedsWork: 'Needs Attention',
        scoreSummary: (done, total, kitValid, kitTotal) =>
          `${done}/${total} checklist · ${kitValid}/${kitTotal} kit OK`,
        viewTips: 'View Tips',
        riskMapParts: {
          country: '1. India',
          state: '2. State',
          district: '3. District (Mathura)',
        },
        selectState: 'Select State',
        hoverHint: 'Hover or tap any marked location for disaster date, severity & source',
        occurredOn: 'Date Occurred',
        severityLabel: 'Severity',
        sourceLabel: 'Source',
        writtenWorks: {
          title: 'Preparedness Brief & Safety Guide',
          subtitle:
            'Essential written guidance paired with the national, state, and Mathura district risk maps.',
          mapGuideTitle: 'How to Read the 3-Level Risk Map',
          mapGuideBody:
            'Scroll through India, State, and Mathura District layers to inspect recorded hazard corridors from NDMA, IMD, CWC, and UP SDMA. Hover or tap any pin to view the exact occurrence date and severity level.',
          rulesTitle: 'Core Action Principles',
          rules: [
            {
              heading: 'Early Warning Readiness',
              detail:
                'Track official NDMA SACHET alerts and keep phones, torches, and power banks charged before red or orange advisories begin.',
            },
            {
              heading: 'Water, Earthquake & Slope Rules',
              detail:
                'Move to upper floors before floodwaters rise, Drop-Cover-Hold during seismic tremors, and avoid steep hill roads during heavy rain.',
            },
            {
              heading: '72-Hour Essentials & Verified Helplines',
              detail:
                'Store sealed drinking water, ORS, prescription medicine, and IDs above floor level. Save 112 and Mathura Control Room (1077) offline.',
            },
          ],
          quickJumpTitle: 'Continue Preparedness',
          openHazardsBtn: 'Hazard Guides & Stay Calm',
          openChecklistBtn: 'My Checklist',
          openKitBtn: 'Pack Emergency Kit',
          openSourcesBtn: 'Reviewed Sources',
          sourceFooter: 'Reviewed against NDMA, IMD, CWC, and UP SDMA advisories.',
        },
      },
    },
    checklist: {
      heading: 'My Checklist',
      subheading:
        'Per-hazard preparedness tasks saved immediately in IndexedDB for offline access.',
      progressOf: (done, total) => `${done} of ${total} done`,
      doneLabel: 'Done',
      notDoneLabel: 'Not done',
      addPlaceholder: 'Add a checklist item (1 to 100 characters)',
      addButton: 'Add Item',
      validationEmpty: 'Please enter a checklist task before saving.',
      validationLength: 'Checklist item must be between 1 and 100 characters.',
      voiceTitle: 'Voice Assistance & Quick Tap Controls',
      voiceExamples:
        'Try saying: "medicine done", "mark water complete", "undo torch", or "read next".',
      voiceListening: 'Listening...',
      voiceStart: 'Start Voice Command',
      voiceStop: 'Stop Listening',
      voiceHeard: 'Heard',
      voiceUnsupported:
        'Voice commands are not supported in this browser. Use the large tap buttons below anytime.',
      quickActionsTitle: 'Large Tap Fallback Controls',
      markNextDone: 'Mark Next Item Done',
      readNextItem: 'Read Next Item',
      resetFilterEmpty: 'Add items above or copy steps from a Prepare guide.',
    },
    kit: {
      heading: 'Emergency Kit',
      subheading:
        'Track supplies, quantities, and expiry dates with automatic 30-day warnings.',
      summaryBanner: (expired, expiringSoon) =>
        `${expired} expired, ${expiringSoon} expiring soon`,
      allOkBanner: 'All tracked kit items are within valid dates.',
      addHeading: 'Add Kit Item',
      nameLabel: 'Item Name (1–60 chars)',
      namePlaceholder: 'Example: Drinking Water (2L bottles)',
      qtyLabel: 'Quantity (1–999)',
      expiryLabel: 'Expiry Date (optional for non-perishables)',
      expiryHint: 'Leave blank for items like torch or whistle.',
      saveItem: 'Add to Kit',
      updateItem: 'Update Item',
      statusExpired: 'Expired',
      statusExpiringSoon: 'Expiring soon',
      statusOk: 'OK',
      noExpiry: 'Non-perishable (no expiry)',
      expiresOn: 'Expires',
      validationName: 'Item name is required and must be 1 to 60 characters.',
      validationQty: 'Quantity must be a whole number from 1 to 999.',
      validationDate: 'Please enter a valid calendar date.',
    },
    kitBag: {
      selectDisaster: 'Select disaster type',
      outsideLabel: 'Necessary items outside bag',
      tapHint: 'Tap an item to jump it into the bag',
      bagLabel: 'Emergency Go-Bag',
      unzippedStatus: 'Completely unzipped',
      zippingStatus: 'Zipping chain...',
      zippedStatus: 'Completely zipped',
      packedCount: (packed, total) => `${packed} of ${total} packed`,
      inBagStatus: 'Packed in bag',
      unzipResetBtn: 'Unzip & Reset',
      completeNotice: 'All essential items are packed and zipped.',
    },
    contacts: {
      heading: 'Emergency Contacts',
      subheading:
        'Pre-loaded official numbers and your personal contacts, stored offline on this device.',
      officialHeading: 'Official & Campus Emergency Numbers',
      officialSubheading:
        'Read-only reviewed numbers. 112 is always listed first.',
      personalHeading: 'Personal Emergency Contacts',
      personalSubheading:
        'Add family, warden, or flatmate numbers (validated Indian mobile or landline).',
      addHeading: 'Add Personal Contact',
      labelField: 'Name or Role (1–50 chars)',
      labelPlaceholder: 'Example: Hostel Warden / Sister',
      phoneField: 'Phone Number (Indian format, optional +91)',
      phonePlaceholder: 'Example: +91 9876543210 or 05662 250900',
      callNow: 'Call',
      readOnlyTag: 'Official · Read-only',
      validationLabel: 'Contact label is required (1 to 50 characters).',
      validationPhone:
        'Enter a valid Indian mobile (10 digits starting 6–9, optional +91) or landline with STD code.',
      sosSettingsTitle: 'One-Gesture SOS Triggers',
      sosHoldLabel: 'Hold red SOS button for 2 seconds',
      sosTripleSLabel: 'Press S key three times quickly',
      sosShakeLabel: 'Shake device gesture (mobile sensor)',
      openSosNow: 'Open SOS Screen',
    },
    sosSheet: {
      title: 'Emergency SOS',
      subtitle:
        'Tap any number below to call immediately. Your personal contacts appear first.',
      triggeredBy: 'Opened via',
      personalFirst: '1. Your Personal Contacts',
      noPersonal:
        'No personal contacts saved yet. Official emergency services are ready below.',
      officialEmergency: '2. Ambulance, Fire & Disaster Management',
      prepareSms: 'Prepare Emergency SMS',
      includeLocation: 'Include my location in SMS (optional)',
      locationUnavailable:
        'Location unavailable or permission not granted — SMS will state that location could not be attached.',
      smsPreviewLabel: 'Ready SMS message',
      openSmsApp: 'Open Device SMS App',
    },
    sources: {
      heading: 'Reviewed Sources',
      subheading:
        'Every guide and helpline in this app comes strictly from reviewed official sources.',
      tableHeading: 'Official Source Mapping Registry',
      topicCol: 'Topic',
      publisherCol: 'Publisher',
      recordsHeading: 'Reviewed Documents & Links',
      reviewedOnLabel: 'Reviewed on',
      visitOfficial: 'Visit official page',
      offlineNotice:
        'Needs internet to open external source links. This verified directory remains viewable offline.',
    },
    demo: {
      buttonLabel: 'Demo & Test Controls',
      title: 'Frontend Test & State Simulator',
      networkLabel: 'Simulated Connection',
      listStateLabel: 'Simulate List State (AC-G2)',
      states: {
        normal: 'Normal',
        loading: 'Loading',
        error: 'Error',
        empty: 'Empty',
      },
      resetDb: 'Reset Demo Seed Data',
      resetSuccess: 'IndexedDB seed data restored.',
    },
    sync: {
      signInBtn: 'Sign in to Sync',
      signingIn: 'Signing in...',
      syncNowBtn: 'Sync now',
      signOutBtn: 'Sign out',
      localOnly: 'Saved on device',
      syncing: 'Syncing...',
      synced: 'Synced',
      syncError: 'Sync paused',
      needsInternetSync: 'Needs internet to sync',
      signInCancelled: 'Sign-in cancelled. Saved on device.',
      popupBlocked: 'Popup blocked. Allow popups to sign in.',
      signInFailed: 'Unable to sign in right now. Saved on device.',
    },
    notifications: {
      barLabel: 'Notifications',
      panelTitle: 'India Disaster Notifications',
      unreadCount: (count) => `${count} unread · India`,
      allCaughtUp: 'All notifications read',
      filterAll: 'All',
      filterUnread: 'Unread',
      markAllRead: 'Mark all read',
      checkUpdates: 'Check updates',
      checking: 'Checking live India feeds...',
      emptyAll: 'No disaster notifications recorded yet.',
      emptyUnread: 'No unread disaster notifications.',
      unreadTag: 'Unread',
      liveTag: 'Live India Feed',
      popupKicker: 'India Disaster Alert',
      readClearly: 'Read notification',
      dismissPopup: 'Dismiss popup',
      whatHappened: 'What Happened',
      safetyActionTitle: 'Recommended Safety Action',
      openSafetyGuide: 'Open Safety Guide',
      openOfficialLink: 'Open Official Source',
      sourceRegionLabel: (source) => `Source: ${source} · Region: India`,
      offlineNotice: 'Offline mode: showing saved India disaster notifications on device.',
      severities: {
        advisory: 'Advisory',
        watch: 'Watch',
        warning: 'Warning',
        severe: 'Severe',
      },
    },
  },
  hi: {
    appName: 'आपदा तैयारी सहायक',
    regionTag: 'जीएलए विश्वविद्यालय · मथुरा, उत्तर प्रदेश',
    nav: {
      prepare: 'तैयारी',
      hazard: 'आपदा',
      checklist: 'मेरी सूची',
      kit: 'आपात किट',
      contacts: 'संपर्क',
      sources: 'स्रोत',
    },
    navShort: {
      prepare: 'तैयारी',
      hazard: 'आपदा',
      checklist: 'सूची',
      kit: 'किट',
      contacts: 'संपर्क',
      sources: 'स्रोत',
    },
    global: {
      sos: 'SOS',
      sosHoldHint: 'SOS के लिए 2 सेकंड दबाएं या टैप करें',
      panicMode: 'पैनिक मोड',
      exitPanic: 'पैनिक मोड बंद करें',
      panicTitle: 'शांत रहें। ये 3 कदम अपनाएं।',
      call112: 'अभी 112 पर कॉल करें',
      readAloud: 'पढ़कर सुनाएं',
      stopReading: 'पढ़ना रोकें',
      voiceControl: 'वॉइस नियंत्रण',
      voiceControlListening: 'वॉइस नियंत्रण चालू · सुन रहा है…',
      voiceControlStop: 'वॉइस नियंत्रण बंद करें',
      voiceControlHint:
        'बोलें: "सूची खोलें", "बाढ़", "पैनिक मोड", "SOS", "पढ़कर सुनाएं", "नीचे"',
      voiceControlUnsupported:
        'इस ब्राउज़र में वॉइस नियंत्रण उपलब्ध नहीं है।',
      voiceControlDenied:
        'माइक्रोफ़ोन अनुमति अस्वीकार की गई। वॉइस नियंत्रण के लिए माइक की अनुमति दें।',
      voiceLastCommand: 'आवाज़',
      accessibility: 'सुगम्यता',
      textSize: 'फ़ॉन्ट आकार',
      languageLabel: 'भाषा',
      displayOptions: 'डिस्प्ले',
      highContrast: 'उच्च कंट्रास्ट',
      reduceMotion: 'कम एनीमेशन',
      online: 'ऑनलाइन',
      offline: 'ऑफ़लाइन',
      needsInternet: 'इंटरनेट आवश्यक है',
      retry: 'पुनः प्रयास करें',
      loadingText: 'डिवाइस स्टोरेज से रिकॉर्ड लोड हो रहे हैं...',
      errorTitle: 'यह सूची अभी लोड नहीं हो सकी',
      errorBody:
        'आपका डेटा डिवाइस पर सुरक्षित है। फिर से कोशिश करने के लिए पुनः प्रयास दबाएं।',
      emptyTitle: 'यहाँ अभी कोई आइटम नहीं है',
      emptyBody: 'नीचे नया आइटम जोड़ें या समीक्षा की गई गाइड से चरण जोड़ें।',
      speechUnsupported:
        'इस ब्राउज़र में पढ़कर सुनाने की सुविधा उपलब्ध नहीं है। सभी निर्देश स्क्रीन पर उपलब्ध हैं।',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      edit: 'संपादित करें',
      delete: 'हटाएं',
      add: 'जोड़ें',
      close: 'बंद करें',
      hideBar: 'बार छिपाएं',
      showBar: 'सुविधाएं',
      backToPrepare: 'वापस',
      menuLabel: 'मेनू',
      menuSectionTitle: 'अन्य अनुभाग पर जाएं',
    },
    prepare: {
      heading: 'तैयारी करें और शांत रहें',
      subheading:
        'मथुरा और राष्ट्रीय आपदाओं के लिए समीक्षा की गई आधिकारिक सुरक्षा गाइड (ऑफ़लाइन उपलब्ध)।',
      selectHazard: 'आपदा चुनें',
      tabs: {
        guide: 'गाइड',
        calm: 'शांत रहें',
        ask: 'पूछें',
        map: 'नक्शा और आश्रय',
      },
      before: 'पहले (Before)',
      during: 'दौरान (During)',
      after: 'बाद में (After)',
      publisher: 'प्रकाशक',
      reviewedOn: 'समीक्षा तिथि',
      openSource: 'आधिकारिक स्रोत खोलें',
      addToChecklist: 'ये कदम मेरी सूची में जोड़ें',
      addedToChecklist: 'मेरी सूची में जोड़ा गया',
      calm: {
        title: 'शांत रहें और स्वयं को संभालें',
        subtitle:
          'सुरक्षित निर्णय लेने के लिए पहले अपनी सांस को धीमा और स्थिर करें।',
        threeLinesTitle: 'अभी के लिए तीन सरल निर्देश',
        threeLines: [
          '1. चलने से पहले चार गहरी और धीमी सांसें लें।',
          '2. कांच, पानी या बिजली के तारों से दूर सुरक्षित स्थान पर जाएं।',
          '3. फोन पास रखें और किसी के खतरे में होने पर 112 पर कॉल करें।',
        ],
        breathingTitle: 'बॉक्स ब्रीदिंग अभ्यास (4-4-4-4)',
        startBreathing: 'सांस टाइमर शुरू करें',
        stopBreathing: 'टाइमर रोकें',
        phases: {
          inhale: 'धीरे-धीरे सांस अंदर लें (4 सेकंड)',
          hold: 'आराम से रोकें (4 सेकंड)',
          exhale: 'धीरे-धीरे सांस बाहर छोड़ें (4 सेकंड)',
          rest: 'कंधे ढीले छोड़ें (4 सेकंड)',
        },
        groundingTitle: '5-4-3-2-1 ग्राउंडिंग अभ्यास',
        groundingSteps: [
          '5 चीज़ें जो आप अभी अपने आसपास देख सकते हैं।',
          '4 स्थिर सतहें जिन्हें आप छू सकते हैं (कुर्सी, दीवार, फर्श)।',
          '3 सामान्य या शांत आवाजें जो आप सुन रहे हैं।',
          '2 जानी-पहचानी गंध या ताज़ी हवा की सांस।',
          '1 अगला सुरक्षित कदम जो आप अभी उठाएंगे।',
        ],
      },
      ask: {
        modeBadge: 'MOCK - not AI',
        title: 'समीक्षित गाइड से प्रश्न पूछें',
        subtitle:
          'केवल ऐप में सहेजी गई आधिकारिक गाइड से उत्तर देता है। कोई निजी डेटा नहीं भेजा जाता।',
        placeholder: 'उदाहरण: बाढ़ के दौरान मुझे क्या करना चाहिए?',
        askBtn: 'समीक्षित उत्तर देखें',
        voiceAskBtn: 'बोलकर पूछें',
        sampleLabel: 'परीक्षण प्रश्न आज़माएं',
        samples: [
          'What should I do during a flood?',
          'भूकंप आने पर क्या करें?',
          'Who won the cricket match?',
        ],
        citationPrefix: 'उद्धृत स्रोत',
        offlineMessage:
          'इंटरनेट आवश्यक है: लाइव प्रश्न-उत्तर के लिए इंटरनेट चाहिए। ऑफ़लाइन कदम पढ़ने के लिए गाइड टैब खोलें।',
        privacyNotice:
          'फोन नंबर या नाम जैसी निजी जानकारी अपने आप हटा दी जाती है।',
        loadingAnswer: 'समीक्षित आधिकारिक गाइड की जांच हो रही है...',
        errorAnswer: 'अभी उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें या 112 पर कॉल करें।',
      },
      map: {
        title: 'अलर्ट, नक्शा और आश्रय स्थल',
        subtitle:
          'आधिकारिक चेतावनी लिंक और मथुरा जिले के समीक्षित आश्रय स्थल।',
        views: {
          country: 'देश (भारत)',
          state: 'राज्य (उत्तर प्रदेश)',
          district: 'जिला / मेरे पास (मथुरा)',
        },
        nearMeBtn: 'मेरे पास (Near me)',
        locationReasonTitle: 'हम आपकी लोकेशन क्यों मांगते हैं',
        locationReasonBody:
          'आपकी लोकेशन केवल मथुरा के नजदीकी आश्रय स्थलों की दूरी दिखाने और दिशा खोलने के लिए उपयोग होती है। इसे सर्वर पर सहेजा नहीं जाता।',
        allowLocation: 'मेरे पास आश्रय देखने की अनुमति दें',
        locationDenied:
          'लोकेशन की अनुमति नहीं मिली। मथुरा कैंपस से दूरी दिखाई जा रही है।',
        alertsHeading: 'नवीनतम आधिकारिक अलर्ट',
        sheltersHeading: 'दूरी के अनुसार समीक्षित आश्रय स्थल',
        directions: 'दिशा (Directions)',
        capacityLabel: 'क्षमता',
        offlineTilesNotice:
          'लाइव अलर्ट और मैप टाइल्स के लिए इंटरनेट आवश्यक है। सहेजी गई आश्रय सूची ऑफ़लाइन उपलब्ध है।',
        cachedLabel: 'डिवाइस पर सहेजा गया · अंतिम अपडेट',
      },
      dashboard: {
        sectionHeading: 'आपदा रुझान',
        greetingNamed: (name) => `नमस्ते, ${name}!`,
        greetingDefault: 'तैयार रहें। शांत रहें।',
        liveUpdates: 'लाइव अपडेट',
        offlineCached: 'ऑफ़लाइन मोड',
        dismissAlert: 'चेतावनी बंद करें',
        viewDetails: 'विवरण देखें',
        humidity: 'नमी',
        windSpeed: 'हवा की गति',
        visibility: 'दृश्यता',
        locationLabel: 'मथुरा, उत्तर प्रदेश (जीएलए कैंपस)',
        weatherLoading: 'मौसम लोड हो रहा है...',
        weatherOffline: 'लाइव मौसम के लिए इंटरनेट चाहिए',
        weatherConditions: {
          clear: 'साफ आसमान',
          partlyCloudy: 'आंशिक बादल',
          fog: 'कोहरा / धुंध',
          rain: 'हल्की बारिश',
          heavyRain: 'भारी बारिश',
          storm: 'तेज़ आंधी / तूफान',
        },
        riskMapTitle: 'आपदा जोखिम मानचित्र',
        viewFullMap: 'पूरा नक्शा देखें',
        riskZoneNote: 'मथुरा जिला और यमुना बेसिन',
        riskLevels: {
          low: 'कम',
          moderate: 'मध्यम',
          high: 'उच्च',
          severe: 'गंभीर',
        },
        scoreTitle: 'आपकी तैयारी स्कोर',
        scoreWell: 'अच्छी तैयारी!',
        scoreModerate: 'तैयारी प्रगति पर',
        scoreNeedsWork: 'ध्यान आवश्यक है',
        scoreSummary: (done, total, kitValid, kitTotal) =>
          `${done}/${total} कार्य · ${kitValid}/${kitTotal} किट ठीक`,
        viewTips: 'सुरक्षा कदम देखें',
        riskMapParts: {
          country: '1. भारत',
          state: '2. राज्य',
          district: '3. जिला (मथुरा)',
        },
        selectState: 'राज्य चुनें',
        hoverHint: 'तिथि, गंभीरता और स्रोत देखने के लिए किसी भी चिह्न पर होवर या टैप करें',
        occurredOn: 'घटना तिथि',
        severityLabel: 'गंभीरता',
        sourceLabel: 'स्रोत',
        writtenWorks: {
          title: 'तैयारी संक्षिप्त गाइड और सुरक्षा निर्देश',
          subtitle:
            'राष्ट्रीय, राज्य और मथुरा जिला जोखिम मानचित्रों के साथ पढ़ने योग्य आवश्यक सुरक्षा मार्गदर्शन।',
          mapGuideTitle: '3-स्तरीय जोखिम मानचित्र कैसे पढ़ें',
          mapGuideBody:
            'NDMA, IMD, CWC और UP SDMA से प्राप्त प्रमुख आपदा क्षेत्रों को देखने के लिए भारत, राज्य और मथुरा जिला मानचित्र स्क्रॉल करें। घटना की तिथि और गंभीरता देखने के लिए किसी भी चिह्न पर होवर या टैप करें।',
          rulesTitle: 'मुख्य सुरक्षा सिद्धांत',
          rules: [
            {
              heading: 'समय से पहले चेतावनी तैयारी',
              detail:
                'आधिकारिक NDMA सचेत अलर्ट पर नज़र रखें और ऑरेंज या रेड चेतावनी पर फोन, टॉर्च व पावर बैंक चार्ज रखें।',
            },
            {
              heading: 'बाढ़, भूकंप और पहाड़ी सुरक्षा',
              detail:
                'बाढ़ का पानी आने से पहले ऊपरी मंजिल पर जाएं, भूकंप में झुकें-ढकें-पकड़ें अपनाएं और भारी बारिश में पहाड़ी यात्रा से बचें।',
            },
            {
              heading: '72-घंटे का सामान व हेल्पलाइन',
              detail:
                'पीने का पानी, ORS, जरूरी दवाएं और पहचान पत्र ऊंचाई पर सुरक्षित रखें। 112 और मथुरा कंट्रोल रूम (1077) ऑफ़लाइन सहेजें।',
            },
          ],
          quickJumpTitle: 'आगे की तैयारी',
          openHazardsBtn: 'आपदा गाइड व शांत रहें',
          openChecklistBtn: 'मेरी तैयारी सूची',
          openKitBtn: 'आपात किट पैक करें',
          openSourcesBtn: 'समीक्षित स्रोत',
          sourceFooter: 'NDMA, IMD, CWC और UP SDMA के आधिकारिक दिशानिर्देशों पर आधारित।',
        },
      },
    },
    checklist: {
      heading: 'मेरी तैयारी सूची',
      subheading:
        'हर आपदा के अनुसार चेकलिस्ट, ऑफ़लाइन उपयोग के लिए तुरंत IndexedDB में सहेजी जाती है।',
      progressOf: (done, total) => `${total} में से ${done} पूरे`,
      doneLabel: 'पूर्ण',
      notDoneLabel: 'बाकी',
      addPlaceholder: 'नया कार्य जोड़ें (1 से 100 अक्षर)',
      addButton: 'जोड़ें',
      validationEmpty: 'कृपया सहेजने से पहले कार्य का नाम लिखें।',
      validationLength: 'कार्य का नाम 1 से 100 अक्षरों के बीच होना चाहिए।',
      voiceTitle: 'वॉइस सहायता और बड़े टैप बटन',
      voiceExamples:
        'बोलकर देखें: "medicine done", "mark water complete", "undo torch", "दवा पूरी" या "अगला पढ़ें"।',
      voiceListening: 'सुन रहा है...',
      voiceStart: 'वॉइस कमांड शुरू करें',
      voiceStop: 'सुनना बंद करें',
      voiceHeard: 'सुना गया',
      voiceUnsupported:
        'इस ब्राउज़र में वॉइस कमांड समर्थित नहीं हैं। नीचे दिए बड़े टैप बटन हमेशा काम करते हैं।',
      quickActionsTitle: 'त्वरित टैप नियंत्रण',
      markNextDone: 'अगला आइटम पूर्ण करें',
      readNextItem: 'अगला आइटम पढ़ें',
      resetFilterEmpty: 'ऊपर से आइटम जोड़ें या गाइड टैब से कदम कॉपी करें।',
    },
    kit: {
      heading: 'आपातकालीन किट',
      subheading:
        'सामान, मात्रा और समाप्ति तिथि (30 दिन की चेतावनी के साथ) ट्रैक करें।',
      summaryBanner: (expired, expiringSoon) =>
        `${expired} समाप्त (Expired), ${expiringSoon} जल्द समाप्त होने वाले`,
      allOkBanner: 'किट के सभी सामान वैध तिथि के भीतर हैं।',
      addHeading: 'किट में सामान जोड़ें',
      nameLabel: 'सामान का नाम (1–60 अक्षर)',
      namePlaceholder: 'उदाहरण: पीने का पानी (2 लीटर बोतल)',
      qtyLabel: 'मात्रा (1–999)',
      expiryLabel: 'समाप्ति तिथि (गैर-नाशवान के लिए खाली छोड़ें)',
      expiryHint: 'टॉर्च या सीटी जैसे सामान के लिए खाली छोड़ें।',
      saveItem: 'किट में जोड़ें',
      updateItem: 'अपडेट करें',
      statusExpired: 'समाप्त (Expired)',
      statusExpiringSoon: 'जल्द समाप्त (Expiring soon)',
      statusOk: 'ठीक (OK)',
      noExpiry: 'कोई समाप्ति तिथि नहीं',
      expiresOn: 'समाप्ति तिथि',
      validationName: 'सामान का नाम आवश्यक है (1 से 60 अक्षर)।',
      validationQty: 'मात्रा 1 से 999 के बीच एक पूर्ण संख्या होनी चाहिए।',
      validationDate: 'कृपया मान्य तिथि चुनें।',
    },
    kitBag: {
      selectDisaster: 'आपदा का प्रकार चुनें',
      outsideLabel: 'बैग के बाहर ज़रूरी सामान',
      tapHint: 'बैग में डालने के लिए सामान पर टैप करें',
      bagLabel: 'आपातकालीन बैग',
      unzippedStatus: 'पूरी तरह खुला (Unzipped)',
      zippingStatus: 'चेन बंद हो रही है...',
      zippedStatus: 'पूरी तरह बंद (Zipped)',
      packedCount: (packed, total) => `${total} में से ${packed} पैक`,
      inBagStatus: 'बैग के अंदर पैक',
      unzipResetBtn: 'चेन खोलें व रीसेट करें',
      completeNotice: 'सभी ज़रूरी सामान बैग में पैक होकर चेन बंद हो गई है।',
    },
    contacts: {
      heading: 'आपातकालीन संपर्क',
      subheading:
        'आधिकारिक नंबर और आपके निजी संपर्क, ऑफ़लाइन उपयोग के लिए डिवाइस पर सहेजे गए हैं।',
      officialHeading: 'आधिकारिक और कैंपस आपातकालीन नंबर',
      officialSubheading:
        'समीक्षित नंबर (रीड-ओनली)। राष्ट्रीय नंबर 112 हमेशा सबसे पहले है।',
      personalHeading: 'निजी आपातकालीन संपर्क',
      personalSubheading:
        'परिवार, वार्डन या रूममेट के नंबर जोड़ें (भारतीय मोबाइल या लैंडलाइन)।',
      addHeading: 'निजी संपर्क जोड़ें',
      labelField: 'नाम या भूमिका (1–50 अक्षर)',
      labelPlaceholder: 'उदाहरण: हॉस्टल वार्डन / बहन',
      phoneField: 'फोन नंबर (भारतीय प्रारूप, वैकल्पिक +91)',
      phonePlaceholder: 'उदाहरण: +91 9876543210 या 05662 250900',
      callNow: 'कॉल करें',
      readOnlyTag: 'आधिकारिक · रीड-ओनली',
      validationLabel: 'संपर्क का नाम आवश्यक है (1 से 50 अक्षर)।',
      validationPhone:
        'मान्य भारतीय मोबाइल (6–9 से शुरू 10 अंक, वैकल्पिक +91) या STD लैंडलाइन नंबर दर्ज करें।',
      sosSettingsTitle: 'एक-जेस्चर SOS विकल्प',
      sosHoldLabel: 'लाल SOS बटन को 2 सेकंड दबाए रखें',
      sosTripleSLabel: 'कीबोर्ड पर S कुंजी तीन बार दबाएं',
      sosShakeLabel: 'फोन हिलाने का जेस्चर (शेक सेंसर)',
      openSosNow: 'SOS स्क्रीन खोलें',
    },
    sosSheet: {
      title: 'आपातकालीन SOS',
      subtitle:
        'तुरंत कॉल करने के लिए किसी भी नंबर पर टैप करें। आपके निजी संपर्क सबसे पहले हैं।',
      triggeredBy: 'खोलने का माध्यम',
      personalFirst: '1. आपके निजी संपर्क',
      noPersonal:
        'अभी कोई निजी संपर्क नहीं जोड़ा गया है। आधिकारिक सेवाएं नीचे उपलब्ध हैं।',
      officialEmergency: '2. एम्बुलेंस, फायर और आपदा प्रबंधन',
      prepareSms: 'आपातकालीन SMS तैयार करें',
      includeLocation: 'SMS में मेरी लोकेशन शामिल करें (वैकल्पिक)',
      locationUnavailable:
        'लोकेशन उपलब्ध नहीं है या अनुमति नहीं दी गई — SMS में यह स्पष्ट लिखा होगा।',
      smsPreviewLabel: 'तैयार SMS संदेश',
      openSmsApp: 'SMS ऐप खोलें',
    },
    sources: {
      heading: 'समीक्षित आधिकारिक स्रोत',
      subheading:
        'इस ऐप में दी गई हर गाइड और हेल्पलाइन केवल समीक्षित आधिकारिक स्रोतों से है।',
      tableHeading: 'आधिकारिक स्रोत मानचित्रण तालिका',
      topicCol: 'विषय (Topic)',
      publisherCol: 'प्रकाशक (Publisher)',
      recordsHeading: 'समीक्षित दस्तावेज़ और लिंक',
      reviewedOnLabel: 'समीक्षा तिथि',
      visitOfficial: 'आधिकारिक पृष्ठ देखें',
      offlineNotice:
        'बाहरी लिंक खोलने के लिए इंटरनेट आवश्यक है। यह सूची ऑफ़लाइन देखी जा सकती है।',
    },
    demo: {
      buttonLabel: 'डेमो और टेस्ट नियंत्रण',
      title: 'फ्रंटएंड टेस्ट और स्टेट सिम्युलेटर',
      networkLabel: 'कनेक्शन स्थिति',
      listStateLabel: 'सूची स्थिति परीक्षण (AC-G2)',
      states: {
        normal: 'सामान्य',
        loading: 'लोडिंग',
        error: 'त्रुटि',
        empty: 'खाली',
      },
      resetDb: 'डेमो डेटा रीसेट करें',
      resetSuccess: 'IndexedDB डेटा रीसेट हो गया।',
    },
    sync: {
      signInBtn: 'सिंक के लिए साइन इन',
      signingIn: 'साइन इन हो रहा है...',
      syncNowBtn: 'अभी सिंक करें',
      signOutBtn: 'साइन आउट',
      localOnly: 'डिवाइस पर सुरक्षित',
      syncing: 'सिंक हो रहा है...',
      synced: 'सिंक हो गया',
      syncError: 'सिंक त्रुटि',
      needsInternetSync: 'सिंक के लिए इंटरनेट चाहिए',
      signInCancelled: 'साइन इन रद्द किया गया। डेटा डिवाइस पर सुरक्षित है।',
      popupBlocked: 'पॉप-अप ब्लॉक है। साइन इन के लिए पॉप-अप अनुमति दें।',
      signInFailed: 'अभी साइन इन नहीं हो सका। डेटा डिवाइस पर सुरक्षित है।',
    },
    notifications: {
      barLabel: 'सूचनाएं',
      panelTitle: 'भारत आपदा सूचना बार',
      unreadCount: (count) => `${count} अपठित · भारत`,
      allCaughtUp: 'सभी सूचनाएं पढ़ी जा चुकी हैं',
      filterAll: 'सभी',
      filterUnread: 'अपठित',
      markAllRead: 'सभी पठित करें',
      checkUpdates: 'ताज़ा जांचें',
      checking: 'भारत के लाइव अलर्ट देखे जा रहे हैं...',
      emptyAll: 'अभी तक कोई आपदा सूचना दर्ज नहीं है।',
      emptyUnread: 'कोई अपठित आपदा सूचना नहीं है।',
      unreadTag: 'नई',
      liveTag: 'लाइव भारत अलर्ट',
      popupKicker: 'भारत आपदा सूचना',
      readClearly: 'विस्तार से पढ़ें',
      dismissPopup: 'पॉप-अप हटाएं',
      whatHappened: 'क्या घटना हुई',
      safetyActionTitle: 'अनुशंसित सुरक्षा कदम',
      openSafetyGuide: 'सुरक्षा गाइड खोलें',
      openOfficialLink: 'आधिकारिक स्रोत खोलें',
      sourceRegionLabel: (source) => `स्रोत: ${source} · क्षेत्र: भारत`,
      offlineNotice: 'ऑफ़लाइन मोड: डिवाइस पर सहेजी गई भारत आपदा सूचनाएं दिखाई जा रही हैं।',
      severities: {
        advisory: 'सलाह',
        watch: 'निगरानी',
        warning: 'चेतावनी',
        severe: 'गंभीर',
      },
    },
  },
};

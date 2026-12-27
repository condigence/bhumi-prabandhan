/**
 * Devanagari transliteration for every person name, place name, and known
 * data note/reference string that appears in the land-record data —
 * Vanshawali-template.json, anshdar*.json, the Khatiyan/plot files, the
 * location hierarchy (District/Anchal/Halka/Mouja/Thana), and the aggregate
 * labels land-data.ts generates alongside them.
 *
 * This is display-only: applied by `Language.transliterateName()` /
 * the `personName` pipe at render time. The underlying data (JSON files,
 * filter matching, color-code lookups) always keeps the English spelling,
 * since that's the key every cross-reference in the app matches on.
 */
export const NAME_TRANSLITERATIONS: Record<string, string> = {
  'Ajay Tiwary': 'अजय तिवारी',
  'Amit Tiwary': 'अमित तिवारी',
  'Amrendra Tiwary': 'अमरेंद्र तिवारी',
  'Bablu Tiwary': 'बबलू तिवारी',
  'Babuji Tiwary': 'बाबूजी तिवारी',
  'Badai Tiwary': 'बड़ई तिवारी',
  'Chandrakumar Tiwary': 'चंद्रकुमार तिवारी',
  'Devendra Tiwary': 'देवेंद्र तिवारी',
  'Devkumar Tiwary': 'देवकुमार तिवारी',
  'Gopal Tiwary': 'गोपाल तिवारी',
  'Hardev Tiwary': 'हरदेव तिवारी',
  'Harkishor Tiwary': 'हरकिशोर तिवारी',
  'Jainarayan Tiwary': 'जयनारायण तिवारी',
  'Kanahiya Tiwary': 'कनहिया तिवारी',
  'Lakhinarayan Tiwary': 'लखीनारायण तिवारी',
  'Narendra Tiwary': 'नरेंद्र तिवारी',
  'Paramhans Tiwary': 'परमहंस तिवारी',
  'Pavan Tiwary': 'पवन तिवारी',
  'Prabhakar Tiwary': 'प्रभाकर तिवारी',
  'Rajkishor Tiwary': 'राजकिशोर तिवारी',
  'Ramakant Tiwary': 'रामकांत तिवारी',
  'Ramchij Tiwary': 'रामचिज तिवारी',
  'Ramkumar Tiwary': 'रामकुमार तिवारी',
  'Ramniwas Tiwary': 'रामनिवास तिवारी',
  'Shashikant Tiwary': 'शशिकांत तिवारी',
  'Shrikant Tiwary': 'श्रीकांत तिवारी',
  'Sidheshwar Tiwary': 'सिद्धेश्वर तिवारी',
  'Sparsh Tiwary': 'स्पर्श तिवारी',
  'Srinivas Tiwary': 'श्रीनिवास तिवारी',
  'Surendra Tiwary': 'सुरेंद्र तिवारी',
  'Umakant Tiwary': 'उमाकांत तिवारी',
  'Vaibhav Tiwary': 'वैभव तिवारी',
  'Vasudev Tiwary': 'वासुदेव तिवारी',
  'Vijay Tiwary': 'विजय तिवारी',
  'Vinod Tiwary': 'विनोद तिवारी',
  'Virendra Tiwary': 'वीरेंद्र तिवारी',
  'Vivek Tiwary': 'विवेक तिवारी',
  'Yugeshwar Tiwary': 'युगेश्वर तिवारी',

  // Aggregate labels land-data.ts generates alongside real names, flowing
  // through the same `name` field (pie slices, Dakhal cells, dropdowns).
  OTHERS: 'अन्य',
  'Not Currently Dakhal (Sold / Unassigned)': 'वर्तमान में दखल नहीं (बिक्री / अनिर्धारित)',

  // Location hierarchy (District / Anchal / Halka / Mouja / Thana), from
  // land-location.ts's data files. Mouja values keep their numeric suffix
  // (e.g. "Gosaipur-109") since that's the lookup key the app matches on.
  Bhojpur: 'भोजपुर',
  Shahpur: 'शाहपुर',
  'Shahpur Patti': 'शाहपुर पट्टी',
  Bilouti: 'बिलौटी',
  Semariya: 'सेमरिया',
  'Byaschak-110': 'ब्यासचक-110',
  'Gosaipur-109': 'गोसाईपुर-109',
  'Randadeeh-111': 'रनदादीह-111',
  Gosaipur: 'गोसाईपुर',
  // Bare forms (no numeric suffix), used by mouja-khatiyan-*.json's khatiyan_name.
  Byaschak: 'ब्यासचक',
  Randadeeh: 'रनदादीह',

  // Anshdar notes/references recorded verbatim from the source sheet
  // (anshdar-1-2.json), repeated for both Harkishor and Ramkumar Tiwary.
  'Mouja vyas chak Thana No. 108, Khata 11, Khesara - 380 and Rakaba - 30 decimal. 30*1/4 = 7.5. Sell kar diye hai':
    'मौजा व्यास चक, थाना नं. 108, खाता 11, खेसरा - 380 और रकबा - 30 डेसिमल। 30×1/4 = 7.5। बेच दिए हैं।',
  '2018 (Refernece - TBD)': '2018 (संदर्भ - लंबित)',
};

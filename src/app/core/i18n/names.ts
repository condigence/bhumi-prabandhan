/**
 * Devanagari transliteration for every person name (and the "OTHERS" /
 * "Not Currently Dakhal" aggregate labels) that appears in the land-record
 * data — Vanshawali-template.json, anshdar*.json, the Khatiyan/plot files,
 * and the aggregate labels land-data.ts generates alongside them.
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
};

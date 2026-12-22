// English locale. Same shape as id.js (enforced by tests/unit/i18n.test.mjs).
// Questionnaire items are original wording based on the symptom domains in the
// references on the About page; they do not reproduce any copyrighted instrument.
// Items must read correctly with both "I" and singular "they" (no is/has/was).

export default {
  lang: 'en',
  numberLocale: 'en-US',

  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  // Index matches Date#getDay(): 0 = Sunday.
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  // Parts of the day for the time question; ids are read by guessHour() in scoring.js.
  dayParts: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' },

  // Concrete, everyday nouns; none is a month or weekday name.
  words: [
    'apple', 'chair', 'river', 'umbrella', 'kitten', 'mountain', 'mirror', 'window',
    'shoe', 'lamp', 'rose', 'train', 'glass', 'banana', 'hat', 'guitar',
    'corn', 'boat', 'key', 'pillow', 'pigeon', 'spoon', 'orange', 'door',
    'coconut', 'bicycle', 'cupboard', 'bucket', 'sheep', 'pencil', 'flag', 'bridge',
    'mango', 'carpet', 'bracelet', 'ship', 'rabbit', 'blanket', 'plate', 'broom',
    'tomato', 'wallet', 'stove', 'tiger', 'button', 'candle', 'basket', 'needle',
  ],

  // Shopping task. Amounts are in minor units (cents).
  money: { currency: 'USD', fractionDigits: 2, notes: [2000, 5000], step: 50, minPrice: 300, pieces: [2000, 1000, 500, 100, 50] },
  goods: ['rice', 'cooking oil', 'sugar', 'eggs', 'laundry soap', 'fruit', 'vegetables', 'cough syrup', 'bread', 'coffee', 'tea', 'fish'],

  // 6 symptom domains x 5 items. Tokens are filled by personalize() from `subjects`.
  changeBank: {
    memory: [
      '{S} forget appointments or plans more often than before',
      '{S} ask the same questions or tell the same stories again and again',
      '{S} more often misplace everyday things, such as keys or glasses',
      '{S} more often forget a conversation or message soon after it happens',
      '{S} more often forget the names of people {S_lower} know reasonably well',
    ],
    orientation: [
      '{S} get confused about the day, the date, or the month',
      '{S} sometimes feel lost or confused in a familiar place',
      '{S} sometimes forget how {S_lower} got somewhere, even a familiar place',
      '{S} find it hard to judge how much time has passed',
      '{S} mistake the time of day, for example thinking it is morning when it is already afternoon',
    ],
    judgment: [
      '{S} make more poor decisions, for example falling for scams or pushy offers',
      '{S} dress in ways that do not suit the weather or the occasion',
      '{S} find it hard to plan things that used to be easy, such as a family event or a shopping list',
      '{S} find it hard to solve everyday problems, for example when something breaks or plans change',
      '{S} pay less attention to personal hygiene or appearance than before',
    ],
    daily: [
      '{S} find it hard to manage money, for example paying bills or counting change',
      '{S} find it hard to finish routine tasks, such as cooking a usual meal',
      '{S} find it hard to learn to use a new device, such as a phone or a remote control',
      '{S} more often forget to take medicines or take the wrong dose',
      '{S} find it hard to follow the rules of a game or hobby {S_lower} used to master, such as cards or knitting',
    ],
    language: [
      '{S} more often struggle to find the right word when speaking',
      '{S} often stop in the middle of a sentence because {S_lower} forget what to say',
      '{S} find it hard to follow a conversation, especially with several people',
      '{S} call things by the wrong name, for example calling a watch a bracelet',
      '{S} find it hard to understand things {S_lower} read or news {S_lower} used to follow easily',
    ],
    behaviour: [
      '{S} lose interest in hobbies or activities {S_lower} used to enjoy',
      '{S} withdraw from family gatherings, community groups, or other social activities',
      '{Poss} mood or personality changed, for example becoming suspicious or quick to anger',
      '{S} more often feel anxious, scared, or sad for no clear reason',
      '{S} more often suspect that others take or hide {poss} belongings',
    ],
  },
  subjects: {
    self: { '{S}': 'I', '{S_lower}': 'I', '{Poss}': 'My', '{poss}': 'my' },
    other: { '{S}': 'They', '{S_lower}': 'they', '{Poss}': 'Their', '{poss}': 'their' },
  },

  domains: {
    orientation: 'Orientation to time',
    memory: 'Delayed recall (remembering words)',
    serial: 'Attention (counting back by 7)',
    months: 'Working memory (months backwards)',
    days: 'Working memory (days backwards)',
    clock: 'Visuospatial (setting a clock)',
    shop: 'Executive function (working out change)',
  },

  levels: [
    {
      short: 'No signs',
      title: 'No signs of impairment',
      summary: 'This result is in the range usually seen with normal cognitive function.',
      advice: [
        'If you or your family still notice changes, talk to a doctor. A short quiz can miss very early changes.',
        'Look after the risk factors you can change: blood pressure, blood sugar, LDL cholesterol, hearing, vision, physical activity, not smoking, and staying socially active.',
      ],
    },
    {
      short: 'Keep an eye',
      title: 'Worth keeping an eye on',
      summary: 'There are a few signs of mild cognitive change. This can fit with mild cognitive impairment, but tiredness, poor sleep, stress, or other conditions can also cause it.',
      advice: [
        'Book an appointment with a general practitioner for a fuller cognitive check.',
        'Ask the doctor to look for treatable causes such as depression, thyroid problems, vitamin B12 deficiency, hearing loss, or medicine side effects.',
        'Check again in 6–12 months if the doctor finds nothing.',
      ],
    },
    {
      short: 'Signs',
      title: 'Signs of cognitive impairment',
      summary: 'This result shows some clear difficulties with memory or other thinking skills.',
      advice: [
        'See a doctor soon, ideally a neurologist or a memory clinic.',
        'Go with a family member who knows the person’s daily life; what they notice matters for the diagnosis.',
        'Bring a list of every medicine and supplement you take.',
      ],
    },
    {
      short: 'Strong signs',
      title: 'Strong signs of cognitive impairment',
      summary: 'This result shows difficulties across many thinking skills. A health professional should assess this as soon as possible.',
      advice: [
        'See a neurologist or an old-age psychiatrist as soon as possible.',
        'Make sure someone can help with money, medicines, and everyday safety until you have been assessed.',
        'If the changes came on suddenly (over hours or days), go to an emergency department: this can be a sign of an emergency such as stroke or delirium.',
      ],
    },
  ],

  ui: {
    next: 'Next',
    skip: 'Skip anyway',
    warnBlank: 'Something is still blank. Fill it in, or tap “Skip anyway” if you don’t know.',
    empty: 'empty',
    textLarger: 'Larger text',
    textSpaced: 'Dyslexia mode',
    readAloud: 'Read aloud',
    readStop: 'Stop reading',
    readNoVoice: 'This device has no English voice yet. Add one in the device settings under text-to-speech, then reload this page.',
    readOnlineConfirm: 'The English voice in this browser uses the internet. The question text will be sent to the browser’s voice provider, for example Google. Your answers and result are not sent. Continue?',
    readResultLocal: 'The result is not read aloud because the voice in this browser uses the internet, and your result must stay on this device.',
    readFailed: 'The text could not be read aloud. Check the internet connection, then try again.',
    aidsLabel: 'Display help',
    leaveConfirm: 'Leave the quiz? All answers will be lost because they are not saved.',
    back: 'Back',
    part1: (i, n) => `Part 1: question ${i} of ${n}`,
    part2Intro: 'Part 1 done, on to Part 2',
    part2Task: (i, n, sub, subN) => `Part 2: task ${i} of ${n}${subN > 1 ? ` (item ${sub} of ${subN})` : ''}`,

    introTitle: 'Check your memory and thinking',
    introLead: ['About 5 minutes to see whether there are signs of memory change worth discussing with a doctor. The questions are based on ', 'published research', '.'],
    introNotice: 'This is not a diagnosis. Only a doctor can diagnose Alzheimer’s disease or dementia. Tiredness, eyesight, and mood can affect the result.',
    introPart1: (n) => `${n} questions about changes in daily life. A family member may answer these.`,
    introPart2: (n) => `${n} light tasks, such as remembering words. The person being checked does these alone.`,
    introPrivacy: 'Answers are processed only on this device and are not saved or sent anywhere.',
    modeLegend: 'Who is this quiz for?',
    modeSelf: 'For myself',
    modeOther: 'For a family member I care for',
    consent: 'I understand that this quiz is not a diagnosis and does not replace a doctor’s assessment.',
    errMode: 'Choose who the quiz is for.',
    errConsent: 'Tick the statement above to continue.',
    start: 'Start the quiz',

    changeTitleSelf: 'Compared with a few years ago, is this happening to you?',
    changeTitleOther: 'Compared with a few years ago, is this happening to them?',
    changeHint: 'Answer “Yes” only if the change is caused by memory or thinking problems, not by physical problems such as joint pain or poor eyesight.',
    answerYes: 'Yes, this has changed',
    answerNo: 'No change',
    answerUnknown: 'I don’t know',

    tasksTitle: 'Light tasks',
    tasksCarer: 'Hand the device to the person you care for. From here on, they answer. You may read the questions out or type their answers, but do not help them answer.',
    tasksRules: ['Do not look at a clock, calendar, another phone, or notes.', 'There is no time limit. Take it calmly.', 'If you do not know an answer, leave it blank and continue.'],
    tasksReady: 'I’m ready',

    wordsTitle: 'Remember these three words',
    wordsText: 'Tap each card, read the word out loud, and remember it well. You will be asked for them again at the end of the quiz.',
    cardClosed: (i) => `Tap to open word ${i}`,
    errCards: 'Open all three cards first',
    wordsDone: 'I’ve memorised them',

    orientTitle: 'Today’s date',
    orientText: 'Answer without looking at a clock, calendar, or phone.',
    orientYear: 'What year is it?',
    orientYearHint: 'Type 4 digits',
    orientMonth: 'What month is it?',
    orientWeekday: 'What day of the week is it?',
    timeTitle: 'Roughly what time is it now?',
    timeText: 'Just guess, without looking at a clock. Within one hour counts as correct.',
    timeHour: 'Hour',
    timePart: 'Part of the day',

    serialTitle: (start) => `Take 7 away from ${start}, then keep taking away 7`,
    serialText: (start, n) => `Start at ${start}. Take away 7 and write the result, then take 7 away from that, ${n} times in all. Enter each answer with the number buttons below. Work it out in your head, without a calculator or paper.`,
    serialLabel: (i) => `Answer ${i}`,

    backwardTitle: (kind, from) => `Name the ${kind === 'months' ? 'months' : 'days'} backwards, starting before ${from}`,
    backwardText: (kind, from) => {
      const unit = kind === 'months' ? 'month' : 'day';
      return `Start with the ${unit} before ${from}, then keep going backwards. Tap the ${unit}s in order. Tap a filled box to clear it.`;
    },
    backwardLabel: (kind, i) => `${kind === 'months' ? 'Month' : 'Day'} ${i}`,

    padDelete: 'Delete',
    padNext: 'Next box',
    slotRemove: 'tap to remove',

    clockTitle: (time) => `Set the clock to ${time}`,
    clockHint: 'Choose the short hand (hour) or long hand (minutes), then tap or drag on the clock. You can also use the turn buttons below the clock.',
    hourHand: 'Short hand',
    minuteHand: 'Long hand',
    turnBack: 'Turn back',
    turnForward: 'Turn forward',
    clockAria: 'Analogue clock with adjustable hands',
    clockStatus: (hour, nextHour, minute) => `Short hand ${nextHour ? `between ${hour} and ${nextHour}` : `at ${hour}`}, long hand at ${minute} minutes`,

    shopTitle: 'Give the change',
    shopLead: (item, price, paid) => `A customer buys ${item} for ${price} and pays with ${paid}.`,
    shopText: 'You are the cashier. Tap the bills and coins below until they add up to the change.',
    trayLabel: 'Money to hand over',
    trayEmpty: 'No money picked yet',
    trayFull: 'Too many pieces. Tap money above to take it back.',
    trayRemove: (amount) => `Take back ${amount}`,
    total: (amount) => `Change so far: ${amount}`,
    clear: 'Clear',

    recallTitle: 'The three words',
    recallText: 'Write the three words you were asked to remember at the start of the tasks. The order does not matter, and small typos are fine.',
    recallLabel: (i) => `Word ${i}`,
    showResult: 'See my result',

    resultTitle: (level, title) => `Level ${level}: ${title}`,
    scaleAria: 'Scale from level 0 to 3',
    scaleHint: 'Tap a level to read what it means',
    levelPeek: (i, title) => `What level ${i} means: ${title}`,
    adviceTitle: 'What to do next',
    scoresTitle: 'Score details',
    taskErrors: 'Task errors, lower is better',
    taskErrorsValue: (e, max) => `${e} of ${max}`,
    changesTitle: 'Changes in daily life',
    changesValue: (c, n, unknown) => `${c} of ${n} answered “Yes”${unknown ? `, ${unknown} “I don’t know”` : ''}`,
    unknownNote: 'Many questions were answered “I don’t know”, so this result is less complete. Ask someone who knows the person’s daily life to answer too.',
    tableCaption: 'Errors by thinking skill',
    colDomain: 'Skill',
    colErrors: 'Errors',
    colNote: 'Note',
    statusGood: 'Good',
    statusSome: 'Some errors',
    statusMany: 'Many errors',
    keySummary: 'Show the correct answers',
    keyWords: (w) => `Three words: ${w}`,
    keySerial: (v) => `Counting back: ${v}`,
    keyBackward: (kind, v) => `${kind === 'months' ? 'Months' : 'Days'} backwards: ${v}`,
    keyClock: (v) => `Clock: ${v}`,
    keyShop: (v) => `Change: ${v}`,
    keyJoin: ' and ',
    keyOrientation: 'Orientation is scored against this device’s date and time.',
    resultNotice: ['This is a screening result, not a diagnosis. The level thresholds are adapted from published cut-offs for similar instruments and have not been clinically validated for this quiz. See ', 'how scoring works (opens a new tab)', '.'],
    print: 'Print result',
    restart: 'Start again',
    restartConfirm: 'Start again with new questions? This result will be lost because it is not saved.',
  },
};

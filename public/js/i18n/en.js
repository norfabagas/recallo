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
      title: 'No signs of cognitive impairment',
      summary: 'Error score 0–4 of 24 in Part 2 and 0–1 “Yes” answers in Part 1. This result does not prove that there is no impairment.',
      advice: [
        'If you or your family still notice changes, talk to a doctor. A short quiz can miss very early changes.',
        'Lower your risk: look after blood pressure, blood sugar, LDL cholesterol, hearing, and vision. Stay physically and socially active, and do not smoke.',
      ],
    },
    {
      short: 'Keep an eye',
      title: 'Mild signs, worth keeping an eye on',
      summary: 'Error score 5–8 of 24 in Part 2, or 2–3 “Yes” answers in Part 1. The cause may be mild cognitive impairment, tiredness, poor sleep, stress, or another condition.',
      advice: [
        'Book a full cognitive check with a general practitioner.',
        'Ask the doctor to look for treatable causes such as depression, thyroid problems, vitamin B12 deficiency, hearing loss, or medicine side effects.',
        'Check again in 6–12 months if the doctor finds nothing.',
      ],
    },
    {
      short: 'Signs',
      title: 'Signs of cognitive impairment',
      summary: 'Error score 9–13 of 24 in Part 2, or 4–6 “Yes” answers in Part 1. A doctor should check this.',
      advice: [
        'See a doctor soon, ideally a neurologist or a memory clinic.',
        'Go with a family member who knows the person’s daily life. What they notice matters for the diagnosis.',
        'Bring a list of all medicines and supplements.',
      ],
    },
    {
      short: 'Strong signs',
      title: 'Strong signs of cognitive impairment',
      summary: 'Error score 14–24 of 24 in Part 2. A doctor should check this as soon as possible.',
      advice: [
        'See a neurologist or an old-age psychiatrist as soon as possible.',
        'Make sure someone can help with money, medicines, and everyday safety until you have been assessed.',
        'If the changes came on suddenly (over hours or days), go to an emergency department. This can be a sign of stroke or delirium.',
      ],
    },
  ],

  ui: {
    next: 'Next',
    skip: 'Skip anyway',
    warnBlank: 'Something is blank. Fill it in, or tap “Skip anyway”.',
    empty: 'empty',
    textLarger: 'Larger text',
    textSpaced: 'Dyslexia mode',
    readAloud: 'Read aloud',
    readStop: 'Stop reading',
    readNoVoice: 'This device has no English voice yet. Add one in the text-to-speech settings, then reload the page.',
    readOnlineConfirm: 'The English voice in this browser uses the internet. Question text is sent to the voice provider, for example Google. Answers and results are not sent. Continue?',
    readResultLocal: 'The result is not read aloud because the voice in this browser uses the internet.',
    readFailed: 'Reading failed. Check the internet connection, then try again.',
    aidsLabel: 'Display help',
    leaveConfirm: 'Leave the quiz? All answers will be lost.',
    back: 'Back',
    part1: (i, n) => `Part 1: question ${i} of ${n}`,
    part2Intro: 'Part 1 done, on to Part 2',
    part2Task: (i, n, sub, subN) => `Part 2: task ${i} of ${n}${subN > 1 ? ` (screen ${sub} of ${subN})` : ''}`,

    introTitle: 'Check your memory and thinking',
    introLead: ['In about 5 minutes, see whether there are signs of memory or thinking problems that a doctor should check. The questions are based on ', 'published research', '.'],
    introNotice: 'Only a doctor can diagnose Alzheimer’s disease or dementia. Tiredness, eyesight, and mood can affect the result.',
    introPart1: (n) => `${n} questions about changes in daily life. A family member may answer.`,
    introPart2: (n) => `${n} short tasks. The person being checked must do these alone.`,
    modeLegend: 'Who is this quiz for?',
    modeSelf: 'For myself',
    modeOther: 'For a family member I care for',
    consent: 'I understand that the result is not a diagnosis and does not replace a doctor’s assessment.',
    errMode: 'Choose who the quiz is for.',
    errConsent: 'Tick the statement above.',
    start: 'Start the quiz',

    changeTitleSelf: 'Compared with a few years ago, is this happening to you?',
    changeTitleOther: 'Compared with a few years ago, is this happening to them?',
    changeHint: 'Answer “Yes” only if memory or thinking problems are the cause, not physical problems such as joint pain.',
    answerYes: 'Yes, this has changed',
    answerNo: 'No change',
    answerUnknown: 'I don’t know',

    tasksTitle: 'Short tasks',
    tasksCarer: 'Hand the device to the person you care for. You may read the questions out and type their answers, but do not help them answer.',
    tasksRules: ['Do not look at a clock, calendar, another phone, or notes.', 'There is no time limit.', 'If you do not know, leave it blank and continue.'],
    tasksReady: 'I’m ready',

    wordsTitle: 'Remember these three words',
    wordsText: 'Tap each card and read the word out loud. You will be asked for these words at the end of the quiz.',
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
    timeText: 'Guess without looking at a clock. Up to 60 minutes off counts as correct.',
    timeHour: 'Hour',
    timePart: 'Part of the day',

    serialTitle: (start) => `Take 7 away from ${start}, then keep taking away 7`,
    serialText: (start, n) => `Take 7 away from ${start}, then 7 from that result, ${n} times in all. Work it out in your head, without a calculator or paper.`,
    serialLabel: (i) => `Answer ${i}`,

    backwardTitle: (kind, from) => `Name the ${kind === 'months' ? 'months' : 'days'} backwards, starting before ${from}`,
    backwardText: (kind, from) => {
      const unit = kind === 'months' ? 'month' : 'day';
      return `Tap the ${unit}s in order. Tap a filled box to clear it.`;
    },
    backwardLabel: (kind, i) => `${kind === 'months' ? 'Month' : 'Day'} ${i}`,

    padDelete: 'Delete',
    padNext: 'Next box',
    slotRemove: 'tap to remove',

    clockTitle: (time) => `Set the clock to ${time}`,
    clockHint: 'Choose a hand, then tap or drag on the clock. The turn buttons work too.',
    hourHand: 'Short hand',
    minuteHand: 'Long hand',
    turnBack: 'Turn back',
    turnForward: 'Turn forward',
    clockAria: 'Analogue clock with adjustable hands',
    clockStatus: (hour, nextHour, minute) => `Short hand ${nextHour ? `between ${hour} and ${nextHour}` : `at ${hour}`}, long hand at ${minute} minutes`,

    shopTitle: 'Give the change',
    shopLead: (item, price, paid) => `A customer buys ${item} for ${price} and pays with ${paid}.`,
    shopText: 'You are the cashier. Tap the money below until it adds up to the change.',
    trayLabel: 'Money to hand over',
    trayEmpty: 'No money picked yet',
    trayFull: 'Too many pieces. Tap money above to take it back.',
    trayRemove: (amount) => `Take back ${amount}`,
    total: (amount) => `Change so far: ${amount}`,
    clear: 'Clear',

    recallTitle: 'The three words',
    recallText: 'Write the three words from the cards at the start of Part 2. Any order; a one-letter typo is fine.',
    recallLabel: (i) => `Word ${i}`,
    showResult: 'See my result',

    resultTitle: (level, title) => `Level ${level}: ${title}`,
    scaleAria: 'Scale from level 0 to 3',
    scaleHint: 'Tap a level to read what it means',
    levelPeek: (i, title) => `What level ${i} means: ${title}`,
    adviceTitle: 'What to do next',
    scoresTitle: 'Score details',
    taskErrors: 'Part 2 error score (0 = no errors)',
    taskErrorsValue: (e, max) => `${e} of ${max}`,
    changesTitle: 'Changes in daily life (Part 1)',
    changesValue: (c, n, unknown) => `${c} of ${n} answered “Yes”${unknown ? `, ${unknown} “I don’t know”` : ''}`,
    unknownNote: 'Half or more of the Part 1 questions were answered “I don’t know”. Those answers are not counted, so the level may be lower than it should be. Ask someone who knows the person’s daily life to answer too.',
    tableCaption: 'Error score by task',
    colDomain: 'Skill',
    colErrors: 'Error score',
    colNote: 'Note',
    statusGood: 'No errors',
    statusSome: 'Partly wrong',
    statusMany: 'All wrong',
    keySummary: 'Show the correct answers',
    keyWords: (w) => `Three words: ${w}`,
    keySerial: (v) => `Counting back: ${v}`,
    keyBackward: (kind, v) => `${kind === 'months' ? 'Months' : 'Days'} backwards: ${v}`,
    keyClock: (v) => `Clock: ${v}`,
    keyShop: (v) => `Change: ${v}`,
    keyJoin: ' and ',
    keyOrientation: 'Date and time are scored against this device.',
    resultNotice: ['This is a screening result, not a diagnosis. The level thresholds are adapted from the AD8 and 6CIT, and have not been clinically validated for this quiz. See ', 'how scoring works (opens a new tab)', '.'],
    print: 'Print result',
    restart: 'Start again',
    restartConfirm: 'Start again with new questions? This result will be lost.',
  },
};

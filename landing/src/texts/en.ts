import type { WorkoutExercise } from '@set-forge/ui';

export const en = {
  title: 'Set Forge — workout planner and training log',
  description:
    'Plan workouts as lists of exercises, count every set as you train, and keep the history of finished workouts.',
  brand: 'Set Forge',
  billet: { text: 'Forged', fit: 3.55 },
  sheet: { text: 'set by set', fit: 6.15 },
  lead: 'Set Forge is a workout log in your browser. Put a workout together, log every set, and keep your history.',
  tryHere: 'Try it here',
  free: 'Free, no ads, nothing to install.',
  program: {
    temperature: '20 °C',
    heading: 'Put your workout together',
    text: 'Choose the exercises, their order, weight, reps and sets. The metal is cold, so change anything: this works right here.',
  },
  training: {
    temperature: '1,100 °C',
    heading: 'Strike by strike',
    text: 'Log a set with a double tap and see how much of the exercise is left.',
  },
  record: {
    temperature: 'Into the water',
    heading: 'Cooled down, written down',
    text: 'A finished workout goes to your history: what you did, when, and how long it took.',
  },
  stamp: {
    temperature: '300 °C, steel turns blue',
    heading: 'Take your workout with you',
    text: 'Save the list as a file now and import it once you have an account. Your workouts and history will be on both your phone and your computer.',
  },
  exercises: [
    { id: 'bench', name: 'Bench press', muscleGroup: 'chest', weight: 62.5, reps: 8, sets: 3 },
    { id: 'row', name: 'Bent-over row', muscleGroup: 'back', weight: 50, reps: 10, sets: 3 },
    { id: 'curl', name: 'Biceps curl', muscleGroup: 'arms', weight: 14, reps: 12, sets: 2 },
  ] satisfies WorkoutExercise[],
  spare: [
    { id: 'press', name: 'Overhead press', muscleGroup: 'shoulders', weight: 30, reps: 8, sets: 3 },
  ] satisfies WorkoutExercise[],
  hood: {
    heading: 'Look under the hood',
    text: 'For developers: every part of the page shows what it is made of and leads to its source.',
  },
  engineering: {
    toggle: 'Engineering view',
    close: 'Switch off',
    source: 'Source',
    figures: 'Measured in this visit',
    content: 'Main content shown',
    shift: 'Layout shift',
    response: 'Slowest response',
    scripts: 'Scripts, unpacked',
    milliseconds: 'ms',
    kilobytes: 'KB',
    noFigure: 'no data',
    parts: {
      heading:
        'One variable font, squeezed and rolled out. A strike heats it with an animated gradient and throws sparks on a canvas.',
      program:
        'The sortable list and number fields of the shared kit, over one reducer. Works by mouse, touch and keyboard.',
      training: 'The exercise card of the app itself. A double tap logs a set, and one pure function counts the total.',
      record: 'The history record of the app. It is in the HTML from the build, and its script comes after the page.',
      save: 'The export format of the app, made in the browser. Nothing is sent anywhere.',
      hood: 'Outlines and notes are plain CSS on an attribute. The figures come from the Performance API.',
    },
  },
  demo: {
    programName: 'Upper body',
    programBehind: 'The workout below still follows the old list.',
    programFollowed: 'The workout below follows this list. Change it on the go: logged sets stay.',
    reforge: 'Update workout',
    lifted: 'kg lifted',
    setsDone: 'Sets done: {{done}} of {{count}}',
    phone: 'The workout as the app shows it',
    finished: 'That was the last set.',
    toRecord: 'See the record',
    again: 'Train again',
    keep: 'Create an account to keep a history',
    recordWaits: 'Nothing here yet. Log every set above, and the workout will land here.',
    recap: '{{year}} recap in the app: open until 15 January',
    save: 'Save as a file',
    saved: 'File saved. Once you have an account, choose Import from a file in the app.',
  },
  features: {
    heading: 'Every tool within reach',
    text: 'All of this already works in the app.',
  },
  tools: {
    program: {
      name: 'Your own workout lists',
      text: 'Any exercises with their weight, reps and sets, in the order you drag them to.',
    },
    log: {
      name: 'A set in one gesture',
      text: 'A double tap logs the set. Close the app mid-workout and come back to the same place.',
    },
    change: {
      name: 'Changes on the go',
      text: 'Edit the list during a workout, and the app offers to update it. The sets you logged are kept.',
    },
    history: { name: 'History of every workout', text: 'What you did, when, and how long it took.' },
    file: {
      name: 'Lists in a file',
      text: 'Export all your workout lists to a file, import them back, or give the file to a friend.',
    },
    devices: { name: 'Phone and computer', text: 'One account, up to five devices at a time. In English and Russian.' },
  },
  questions: { heading: 'Questions' },
  answers: [
    { question: 'How much does it cost?', answer: 'Nothing. There is no paid plan and there are no ads.' },
    {
      question: 'Can I try it without an account?',
      answer:
        'Yes, right on this page: change the exercises, log the sets, save the list as a file. With an account, your workout lists and history are on both your phone and your computer.',
    },
    {
      question: 'Do I have to install anything?',
      answer:
        'No, it opens in the browser of a phone or a computer. Add it to the home screen and it starts like any other app. It needs the internet.',
    },
    {
      question: 'Are there ready-made workouts?',
      answer: 'No, you make your own workout lists. A friend can send you a file with theirs, and you import it.',
    },
    {
      question: 'What happens to my data if I leave?',
      answer:
        'Export your workout lists to a file and delete the account in your profile: the lists and the history go with it. The file does not include the history.',
    },
  ],
  menu: {
    label: 'Sections of the page',
    program: 'Try it',
    record: 'History',
    features: 'Features',
    questions: 'Questions',
  },
  documents: {
    privacy:
      'What personal data Set Forge processes, why and for how long, who it is shared with, and how to use your rights.',
    terms:
      'The rules of using Set Forge: the account, your data, acceptable use, liability and how to reach the operator.',
  },
  notFound: {
    title: 'Page not found',
    code: '404',
    heading: 'This page was never forged',
    text: 'There is nothing at this address. Check it for a typo or start from the home page.',
    home: 'To the home page',
  },
  toApp: 'Open app',
  signIn: 'Log in',
  signUp: 'Create account',
  openApp: 'Go to the app',
  languages: 'Language of the page',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  sourceCode: 'Source code',
};

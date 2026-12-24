import type { WorkoutExercise } from '@set-forge/ui';

export const en = {
  title: 'Set Forge — workout planner and training log',
  description:
    'Plan workouts as lists of exercises, count every set as you train, and keep the history of finished workouts.',
  brand: 'Set Forge',
  billet: { text: 'Forged', fit: 3.55 },
  sheet: { text: 'set by set', fit: 6.15 },
  lead: 'Put a workout together from exercises, count every set as you train, and keep what you have done.',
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
    text: 'Save it as a file now and import it once you have an account. Your workouts and history are then on every device.',
  },
  exercises: [
    { id: 'bench', name: 'Bench press', muscleGroup: 'chest', weight: 62.5, reps: 8, sets: 3 },
    { id: 'row', name: 'Bent-over row', muscleGroup: 'back', weight: 50, reps: 10, sets: 3 },
    { id: 'curl', name: 'Biceps curl', muscleGroup: 'arms', weight: 14, reps: 12, sets: 2 },
  ] satisfies WorkoutExercise[],
  demo: {
    programName: 'Upper body',
    programWaits: 'The workout below has started. Your changes will get into the next one.',
    lifted: 'kg lifted',
    finished: 'That was the last set.',
    toRecord: 'See the record',
    again: 'Train again',
    recordWaits: 'Nothing here yet. Log every set above, and the workout will land here.',
    save: 'Save as a file',
  },
  signIn: 'Log in',
  signUp: 'Create account',
  openApp: 'Go to the app',
  languages: 'Language of the page',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  sourceCode: 'Source code',
};

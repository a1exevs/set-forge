import { createRandom, shuffled } from './random';
import {
  type ForgedItem,
  type ForgedItemId,
  ITEM_IDS,
  type Metal,
  METALS,
  type StampId,
  STAMPS,
} from '../config/forged-items';

type Workout = {
  userId: number;
  /** The place of the workout in the history, from 1. */
  historyNumber: number | null;
  exercises: { sets: number; completedSets: number }[];
};

const STEELS: ReadonlySet<Metal> = new Set<Metal>(['steel', 'blued', 'damask']);
const COLLECTION_SIZE = ITEM_IDS.length * METALS.length;

/** What a finished workout has forged; nothing without a logged set (workout-session/forged-item-of-its-own). */
export const getForgedItem = ({ userId, historyNumber, exercises }: Workout): ForgedItem | null => {
  // An older server sends no number
  if (!historyNumber || !exercises.some(({ completedSets }) => completedSets > 0)) {
    return null;
  }
  const index = historyNumber - 1;
  const seed = `${userId}/${Math.floor(index / COLLECTION_SIZE)}`;
  const round = Math.floor((index % COLLECTION_SIZE) / ITEM_IDS.length);
  // A round has every item once
  const item = shuffled(ITEM_IDS, `${seed}/round/${round}`)[index % ITEM_IDS.length] as ForgedItemId;
  // Every round moves each item one metal on: no pair comes twice, and a round has all the metals about evenly
  const place = shuffled(ITEM_IDS, `${seed}/places`).indexOf(item);
  const metal = shuffled(METALS, `${seed}/metals`)[(place + round) % METALS.length] as Metal;

  const isWhole = exercises.every(({ sets, completedSets }) => completedSets >= sets);
  const stamps = STAMPS.filter(id => (id !== 'full' || isWhole) && (id !== 'steel' || STEELS.has(metal)));
  const stamp = stamps[Math.floor(createRandom(`${userId}/stamp/${index}`)() * stamps.length)] as StampId;
  return { item, metal, stamp };
};

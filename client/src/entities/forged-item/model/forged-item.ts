import { createRandom, shuffled } from './random';
import {
  type ForgedItem,
  type ForgedItemId,
  type ForgedStage,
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

const COLLECTION_SIZE = ITEM_IDS.length * METALS.length;
/** The share of the planned sets that gives the metal a shape. */
const SHAPE_SHARE = 0.5;

/** How far the logged sets have brought the metal; not at all without one. */
const getStage = (exercises: Workout['exercises']): ForgedStage | null => {
  const logged = exercises.reduce((total, { completedSets }) => total + completedSets, 0);
  const planned = exercises.reduce((total, { sets }) => total + sets, 0);
  if (logged === 0) {
    return null;
  }
  if (logged >= planned) {
    return 'finished';
  }
  return logged >= planned * SHAPE_SHARE ? 'unfinished' : 'ingot';
};

/** What a finished workout has forged; nothing without a logged set (workout-session/forged-item-of-its-own). */
export const getForgedItem = ({ userId, historyNumber, exercises }: Workout): ForgedItem | null => {
  const stage = getStage(exercises);
  // An older server sends no number
  if (!historyNumber || !stage) {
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

  const stamp = STAMPS[Math.floor(createRandom(`${userId}/stamp/${index}`)() * STAMPS.length)] as StampId;
  return { item, metal, stage, stamp: stage === 'finished' ? stamp : null };
};

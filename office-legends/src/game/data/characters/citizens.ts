import type { Look } from '../../core/types';

/** Townsfolk and spirits. Entirely fictional and not connected to any real person. */
export const CITIZENS: Record<string, { name: string; title: string; look: Look; ghost?: boolean }> = {
  cafeOwner: {
    name: 'Café Owner',
    title: 'Blue Kettle Café',
    look: { skin: 1, hair: 'bun', hairColor: 5, outfit: 'casual', color: 2, trim: 5 },
  },
  shopkeeper: {
    name: 'Shopkeeper',
    title: 'Department Store',
    look: { skin: 1, hair: 'short', hairColor: 0, outfit: 'casual', color: 1, trim: 4, glasses: true },
  },
  elder: {
    name: 'Ger Elder',
    title: 'Northern hills',
    look: { skin: 2, hair: 'short', hairColor: 4, outfit: 'deel', color: 2, trim: 4, hat: 'fur', beard: true },
  },
  merchant: {
    name: 'Lost Merchant',
    title: 'Peace Avenue',
    look: { skin: 2, hair: 'short', hairColor: 0, outfit: 'deel', color: 3, trim: 4, beard: true },
  },
  photographer: {
    name: 'Photographer',
    title: 'Sükhbaatar Square',
    look: { skin: 1, hair: 'short', hairColor: 1, outfit: 'coat', color: 4, trim: 0, hat: 'fur' },
  },
  child: {
    name: 'Kid with a Sled',
    title: 'Northern hills',
    look: { skin: 1, hair: 'spiky', hairColor: 0, outfit: 'casual', color: 2, trim: 4 },
  },
  walkerA: {
    name: 'Pedestrian',
    title: '',
    look: { skin: 0, hair: 'long', hairColor: 1, outfit: 'coat', color: 7, trim: 5 },
  },
  walkerB: {
    name: 'Pedestrian',
    title: '',
    look: { skin: 1, hair: 'short', hairColor: 0, outfit: 'suit', color: 0, trim: 5 },
  },
  walkerC: {
    name: 'Student',
    title: '',
    look: { skin: 1, hair: 'braids', hairColor: 0, outfit: 'casual', color: 1, trim: 5 },
  },
  walkerD: {
    name: 'Commuter',
    title: '',
    look: { skin: 2, hair: 'short', hairColor: 0, outfit: 'coat', color: 3, trim: 0 },
  },
  vendor: {
    name: 'Street Vendor',
    title: 'Peace Avenue',
    look: { skin: 2, hair: 'bun', hairColor: 0, outfit: 'deel', color: 4, trim: 2, hat: 'fur' },
  },
  staffA: {
    name: 'Office Worker',
    title: 'Main Office',
    look: { skin: 1, hair: 'short', hairColor: 0, outfit: 'suit', color: 0, trim: 1 },
  },
  staffB: {
    name: 'Office Worker',
    title: 'Main Office',
    look: { skin: 0, hair: 'long', hairColor: 0, outfit: 'suit', color: 6, trim: 5 },
  },
  staffC: {
    name: 'Junior Analyst',
    title: 'Credit Rating Agency',
    look: { skin: 1, hair: 'bob', hairColor: 0, outfit: 'suit', color: 5, trim: 6 },
  },
  keeperEcho: {
    name: 'Echo of the Keeper',
    title: 'Nomt',
    ghost: true,
    look: { skin: 3, hair: 'long', hairColor: 4, outfit: 'robe', color: 6, trim: 5, hat: 'circlet' },
  },
  weigherEcho: {
    name: 'Echo of the Weigher',
    title: 'Nomt',
    ghost: true,
    look: { skin: 3, hair: 'bald', hairColor: 4, outfit: 'robe', color: 7, trim: 4, hat: 'hood' },
  },
};

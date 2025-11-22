import placeholderData from './placeholder-images.json';

export type GuagrImage = {
  id: string;
  url: string;
  title: string;
};

export type Transaction = {
  id: string;
  type: 'deposit' | 'vote' | 'payout';
  amount: number;
  timestamp: string;
  description: string;
};

export const initialImages: GuagrImage[] = placeholderData.placeholderImages.map(img => ({
  id: img.id,
  url: img.imageUrl,
  title: img.description,
}));

export const VOTE_COST = 90;
export const ROUND_DURATION = 300; // 5 minutes in seconds
export const PAYOUT_PERCENTAGE = 0.9;

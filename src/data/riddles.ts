export type Riddle = { q: string; a: string[]; hint: string };

const r = (q: string, hint: string, ...a: string[]): Riddle => ({ q, hint, a });

export const LEVELS: { title: string; lockLabel: string; bank: Riddle[] }[] = [
  {
    title: 'The First Key',
    lockLabel: 'LOCK I',
    bank: [
      r('What has many keys but opens no locks?', 'You play music on it with your fingers.', 'piano', 'keyboard'),
      r('What has a head and a tail but no body?', 'You flip it to make a choice.', 'coin'),
      r('What gets wetter the more it dries?', 'You reach for it right after a shower.', 'towel'),
      r('What has hands but can never clap?', 'It hangs on a wall and counts moments.', 'clock', 'watch'),
    ],
  },
  {
    title: 'The Hidden Symbol',
    lockLabel: 'LOCK II',
    bank: [
      r('I appear once in a minute, twice in a moment, never in a thousand years.', 'Look closely at the spelling of each word.', 'm', 'letter m'),
      r('What circle has no start or end and is often worn on a finger?', 'A piece of jewelry symbolizing commitment.', 'ring', 'wedding ring'),
      r('Which symbol looks like an 8 lying down and means “without end”?', 'Common in math for endlessness.', 'infinity', 'infinity symbol'),
      r('What has one eye but cannot see?', 'It helps sew cloth together.', 'needle'),
    ],
  },
  {
    title: 'The Forgotten Code',
    lockLabel: 'LOCK III',
    bank: [
      r('Crack the code: 2, 6, 12, 20, 30, ?', 'The gaps grow by 4, 6, 8, 10, then 12.', '42', 'forty two'),
      r('Crack the code: 1, 1, 2, 3, 5, 8, ?', 'Each number is the sum of the two before it.', '13', 'thirteen'),
      r('Crack the code: 3, 6, 11, 18, 27, ?', 'Add consecutive odd numbers: +3, +5, +7, +9, +11.', '38', 'thirty eight'),
      r('Crack the code: 4, 9, 16, 25, 36, ?', 'These are consecutive perfect squares.', '49', 'forty nine'),
    ],
  },
  {
    title: 'The Mystery Door',
    lockLabel: 'LOCK IV',
    bank: [
      r('What must be broken before you can use it?', 'Often cracked into a hot pan for breakfast.', 'egg'),
      r('I speak without a mouth and answer when you call. What am I?', 'You hear it bounce back in a canyon.', 'echo'),
      r('The more you take, the more you leave behind. What are they?', 'You make them whenever you walk.', 'footsteps', 'steps', 'footprints'),
      r('What can fill a room but takes up zero space?', 'Flip a switch to make it appear.', 'light'),
    ],
  },
  {
    title: 'The Final Treasure',
    lockLabel: 'LOCK V',
    bank: [
      r('I have cities but no houses, and water but no fish. What am I?', 'Travelers fold or load it to navigate.', 'map'),
      r('The more of me there is, the less you see. What am I?', 'It arrives when every light goes out.', 'darkness', 'dark', 'fog'),
      r('If you have me, you want to share me. If you share me, you no longer have me.', 'Whispering it ruins it.', 'secret'),
      r('I am light as a feather, yet the strongest person cannot hold me for five minutes.', 'You take it in and let it out every few seconds.', 'breath'),
    ],
  },
];

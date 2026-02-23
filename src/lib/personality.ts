export const PERSONALITY_TYPES = [
  { id: 'dark_thinker', name: 'The Dark Thinker', description: 'You love complex narratives, ambiguous endings, and films that make you question reality. Thrillers and mind-benders are your go-to.' },
  { id: 'feel_good', name: 'The Feel Good Explorer', description: 'You prefer uplifting stories, happy endings, and movies that leave you inspired. Comedy and heartwarming dramas call to you.' },
  { id: 'adrenaline', name: 'The Adrenaline Seeker', description: 'You crave action, fast pacing, and high stakes. Blockbusters and edge-of-your-seat experiences are your favorite.' },
  { id: 'indie_lover', name: 'The Indie Lover', description: 'You seek unique voices, artistic storytelling, and films off the beaten path. International and indie cinema speak to you.' },
  { id: 'mind_bender', name: 'The Mind-Bender', description: 'You enjoy puzzles, plot twists, and stories that play with time and perception. Sci-fi and psychological films are your jam.' },
  { id: 'comfort', name: 'The Comfort Watcher', description: 'You love rewatching favorites, cozy vibes, and familiar genres. Comfort over novelty, and that\'s perfectly fine.' },
] as const;

export type PersonalityId = typeof PERSONALITY_TYPES[number]['id'];

export const QUIZ_QUESTIONS = [
  { id: 'ending', label: 'Preferred ending?', options: [{ value: 'happy', label: 'Happy / uplifting' }, { value: 'dark', label: 'Dark / ambiguous' }] },
  { id: 'pace', label: 'Preferred pace?', options: [{ value: 'fast', label: 'Fast-paced' }, { value: 'slow', label: 'Slow & immersive' }] },
  { id: 'reality', label: 'Reality or fantasy?', options: [{ value: 'reality', label: 'Grounded in reality' }, { value: 'fantasy', label: 'Fantasy / escapism' }] },
  { id: 'language', label: 'Language preference?', options: [{ value: 'any', label: 'Any language' }, { value: 'native', label: 'Prefer my language' }] },
  { id: 'watching', label: 'Solo or group?', options: [{ value: 'solo', label: 'Solo viewing' }, { value: 'group', label: 'Group / family' }] },
  { id: 'emotional', label: 'Emotional or action?', options: [{ value: 'emotional', label: 'Emotional / character-driven' }, { value: 'action', label: 'Action / spectacle' }] },
  { id: 'era', label: 'Classic or modern?', options: [{ value: 'classic', label: 'Classic cinema' }, { value: 'modern', label: 'Modern films' }] },
  { id: 'venue', label: 'Cinema or OTT?', options: [{ value: 'cinema', label: 'Big screen experience' }, { value: 'ott', label: 'OTT / at home' }] },
] as const;

/** Map quiz answers to personality (simple scoring) */
export function computePersonality(answers: Record<string, string>): PersonalityId {
  let dark = 0, feelGood = 0, adrenaline = 0, indie = 0, mindBend = 0, comfort = 0;
  if (answers.ending === 'dark') dark += 2; else feelGood += 2;
  if (answers.pace === 'fast') { adrenaline += 2; } else { indie += 1; mindBend += 1; }
  if (answers.reality === 'fantasy') { mindBend += 2; } else { indie += 1; }
  if (answers.language === 'any') indie += 2;
  if (answers.watching === 'solo') { dark += 1; mindBend += 1; } else { feelGood += 1; comfort += 1; }
  if (answers.emotional === 'action') { adrenaline += 2; } else { dark += 1; feelGood += 1; }
  if (answers.era === 'classic') indie += 2; else adrenaline += 1;
  if (answers.venue === 'ott') comfort += 2; else adrenaline += 1;

  const scores = [
    { id: 'dark_thinker' as const, s: dark },
    { id: 'feel_good' as const, s: feelGood },
    { id: 'adrenaline' as const, s: adrenaline },
    { id: 'indie_lover' as const, s: indie },
    { id: 'mind_bender' as const, s: mindBend },
    { id: 'comfort' as const, s: comfort },
  ];
  scores.sort((a, b) => b.s - a.s);
  return scores[0].id;
}

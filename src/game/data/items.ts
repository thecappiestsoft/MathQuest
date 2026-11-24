import type { ItemDef } from '../types';
import { T } from '../i18n';

export const ITEMS: ItemDef[] = [
  // Różdżki
  { id: 'wand_novice', name: T('Różdżka Ucznia', `Apprentice's Wand`), type: 'wand', icon: '🪄', rarity: 'zwykły', desc: T('Pierwsza różdżka każdego adepta.', `Every adept's first wand.`), bonus: { atk: 1 } },
  { id: 'wand_oak', name: T('Dębowa Różdżka', 'Oak Wand'), type: 'wand', icon: '🪄', rarity: 'rzadki', desc: T('Solidna różdżka z dębu z Doliny Liczb.', 'A sturdy wand of oak from the Valley of Numbers.'), bonus: { atk: 3 } },
  { id: 'wand_crystal', name: T('Kryształowa Różdżka', 'Crystal Wand'), type: 'wand', icon: '🔮', rarity: 'epicki', desc: T('Wyrzeźbiona z kryształu Gór Geometrii.', 'Carved from crystal of the Geometry Mountains.'), bonus: { atk: 5 } },
  { id: 'wand_star', name: T('Gwiezdna Różdżka', 'Star Wand'), type: 'wand', icon: '🌟', rarity: 'legendarny', desc: T('Utkana ze światła gwiazd Kosmicznej Przestrzeni.', 'Woven from the starlight of Cosmic Space.'), bonus: { atk: 7, mp: 10 } },
  // Księgi
  { id: 'book_notes', name: T('Zeszyt Notatek', 'Notebook'), type: 'book', icon: '📓', rarity: 'zwykły', desc: T('Twoje notatki z lekcji. +5 MP.', 'Your lesson notes. +5 MP.'), bonus: { mp: 5 } },
  { id: 'book_hints', name: T('Księga Wskazówek', 'Book of Hints'), type: 'book', icon: '📘', rarity: 'rzadki', desc: T('Pierwsza wskazówka w każdej walce nie obniża obrażeń.', 'The first hint in each battle does not reduce damage.'), bonus: { freeHints: 1, mp: 5 } },
  { id: 'book_great', name: T('Wielka Księga Wzorów', 'Great Book of Formulas'), type: 'book', icon: '📚', rarity: 'epicki', desc: T('Dwie wskazówki w walce bez kary. +10 MP.', 'Two hints per battle without penalty. +10 MP.'), bonus: { freeHints: 2, mp: 10 } },
  // Amulety
  { id: 'amulet_health', name: T('Amulet Zdrowia', 'Amulet of Health'), type: 'amulet', icon: '📿', rarity: 'rzadki', desc: T('+20 punktów zdrowia.', '+20 health points.'), bonus: { hp: 20 } },
  { id: 'amulet_pitagoras', name: T('Amulet Pitagorasa', 'Amulet of Pythagoras'), type: 'amulet', icon: '🔺', rarity: 'epicki', desc: T('+40 punktów zdrowia.', '+40 health points.'), bonus: { hp: 40 } },
  // Peleryny
  { id: 'cloak_travel', name: T('Peleryna Podróżnika', `Traveller's Cloak`), type: 'cloak', icon: '🧥', rarity: 'rzadki', desc: T('+3 obrony.', '+3 defence.'), bonus: { def: 3 } },
  { id: 'cloak_fractal', name: T('Peleryna Fraktali', 'Fractal Cloak'), type: 'cloak', icon: '🧣', rarity: 'epicki', desc: T('+6 obrony.', '+6 defence.'), bonus: { def: 6 } },
  // Pierścienie
  { id: 'ring_diligence', name: T('Pierścień Pilności', 'Ring of Diligence'), type: 'ring', icon: '💍', rarity: 'rzadki', desc: T('+10% doświadczenia.', '+10% experience.'), bonus: { xpPct: 10 } },
  { id: 'ring_sage', name: T('Pierścień Mędrca', `Sage's Ring`), type: 'ring', icon: '💎', rarity: 'epicki', desc: T('+20% doświadczenia.', '+20% experience.'), bonus: { xpPct: 20 } },
  // Mikstury i kryształy
  { id: 'potion_hp', name: T('Mikstura Zdrowia', 'Health Potion'), type: 'potion', icon: '🧪', rarity: 'zwykły', desc: T('Przywraca 50 HP w czasie walki.', 'Restores 50 HP during battle.') },
  { id: 'potion_mp', name: T('Eliksir Many', 'Mana Elixir'), type: 'potion', icon: '🫙', rarity: 'zwykły', desc: T('Przywraca 30 MP w czasie walki.', 'Restores 30 MP during battle.') },
  { id: 'crystal_shield', name: T('Kryształ Ochrony', 'Crystal of Protection'), type: 'crystal', icon: '🛡️', rarity: 'rzadki', desc: T('Blokuje następny atak przeciwnika (także specjalny).', `Blocks the enemy's next attack (special ones too).`) },
  // Kosmetyki – szaty
  { id: 'cos_robe_default', name: T('Szata Adepta', `Adept's Robe`), type: 'cosmetic', icon: '👘', rarity: 'zwykły', desc: T('Klasyczna fioletowa szata Akademii.', 'The classic purple robe of the Academy.'), cosmetic: { part: 'robe', value: '#6d4bd8' } },
  { id: 'cos_robe_szmaragd', name: T('Szata Szmaragdowa', 'Emerald Robe'), type: 'cosmetic', icon: '👘', rarity: 'rzadki', desc: T('Szata w kolorze łąk Doliny Liczb.', 'A robe the colour of the Valley of Numbers meadows.'), cosmetic: { part: 'robe', value: '#159a6b' }, price: 120 },
  { id: 'cos_robe_nocna', name: T('Szata Nocna', 'Night Robe'), type: 'cosmetic', icon: '👘', rarity: 'rzadki', desc: T('Granatowa szata ze srebrnymi gwiazdami.', 'A navy robe with silver stars.'), cosmetic: { part: 'robe', value: '#1f2b6b' }, price: 180 },
  { id: 'cos_robe_morska', name: T('Szata Morska', 'Sea Robe'), type: 'cosmetic', icon: '👘', rarity: 'rzadki', desc: T('Nagroda z Wysp Ułamków.', 'A reward from the Fraction Isles.'), cosmetic: { part: 'robe', value: '#0e8fb0' } },
  { id: 'cos_robe_rubin', name: T('Szata Rubinowa', 'Ruby Robe'), type: 'cosmetic', icon: '👘', rarity: 'epicki', desc: T('Nagroda z Miasta Algebry.', 'A reward from the City of Algebra.'), cosmetic: { part: 'robe', value: '#b3203f' } },
  { id: 'cos_robe_zlota', name: T('Szata Złota', 'Golden Robe'), type: 'cosmetic', icon: '👘', rarity: 'legendarny', desc: T('Szata mistrzów Twierdzy.', 'The robe of the Fortress masters.'), cosmetic: { part: 'robe', value: '#c8901a' } },
  { id: 'cos_robe_grafit', name: T('Szata Grafitowa', 'Graphite Robe'), type: 'cosmetic', icon: '👘', rarity: 'rzadki', desc: T('Elegancka szata w odcieniu grafitu.', 'An elegant graphite-grey robe.'), cosmetic: { part: 'robe', value: '#3b4252' }, price: 150 },
  // kapelusze
  { id: 'cos_hat_default', name: T('Kapelusz Adepta', `Adept's Hat`), type: 'cosmetic', icon: '🎩', rarity: 'zwykły', desc: T('Spiczasty kapelusz Akademii.', 'The pointed hat of the Academy.'), cosmetic: { part: 'hat', value: 'pointy' } },
  { id: 'cos_hat_kaptur', name: T('Kaptur Wędrowca', `Wanderer's Hood`), type: 'cosmetic', icon: '🧢', rarity: 'rzadki', desc: T('Nagroda z Gór Geometrii.', 'A reward from the Geometry Mountains.'), cosmetic: { part: 'hat', value: 'hood' } },
  { id: 'cos_hat_beret', name: T('Beret Uczonego', `Scholar's Cap`), type: 'cosmetic', icon: '🎓', rarity: 'rzadki', desc: T('Biret absolwenta.', `A graduate's mortarboard.`), cosmetic: { part: 'hat', value: 'grad' }, price: 220 },
  { id: 'cos_hat_gwiezdny', name: T('Kapelusz Gwiezdny', 'Star Hat'), type: 'cosmetic', icon: '⭐', rarity: 'epicki', desc: T('Nagroda z Kosmicznej Przestrzeni.', 'A reward from Cosmic Space.'), cosmetic: { part: 'hat', value: 'star' } },
  { id: 'cos_hat_korona', name: T('Korona Liczb', 'Crown of Numbers'), type: 'cosmetic', icon: '👑', rarity: 'legendarny', desc: T('Nagroda za pokonanie Mistrza Losowości.', 'A reward for defeating the Master of Randomness.'), cosmetic: { part: 'hat', value: 'crown' } },
  // aury
  { id: 'cos_aura_none', name: T('Bez aury', 'No aura'), type: 'cosmetic', icon: '⚪', rarity: 'zwykły', desc: T('Skromność to też styl.', 'Modesty is a style too.'), cosmetic: { part: 'aura', value: 'none' } },
  { id: 'cos_aura_niebieska', name: T('Aura Błękitna', 'Azure Aura'), type: 'cosmetic', icon: '🔵', rarity: 'rzadki', desc: T('Delikatna, błękitna poświata.', 'A gentle blue glow.'), cosmetic: { part: 'aura', value: '#5cc8ff' } },
  { id: 'cos_aura_zielona', name: T('Aura Liściasta', 'Leaf Aura'), type: 'cosmetic', icon: '🟢', rarity: 'rzadki', desc: T('Zielona poświata natury.', 'The green glow of nature.'), cosmetic: { part: 'aura', value: '#5be37d' }, price: 150 },
  { id: 'cos_aura_ognista', name: T('Aura Ognista', 'Fire Aura'), type: 'cosmetic', icon: '🟠', rarity: 'epicki', desc: T('Płonąca poświata zwycięzcy.', `The blazing glow of a champion.`), cosmetic: { part: 'aura', value: '#ff8a3d' } },
  { id: 'cos_aura_teczowa', name: T('Aura Tęczowa', 'Rainbow Aura'), type: 'cosmetic', icon: '🌈', rarity: 'legendarny', desc: T('Aura Mistrza Matemagii.', 'The aura of the Master of Mathemagic.'), cosmetic: { part: 'aura', value: 'rainbow' } },
  // chowańce
  { id: 'cos_pet_none', name: T('Bez chowańca', 'No companion'), type: 'cosmetic', icon: '➖', rarity: 'zwykły', desc: T('Podróżujesz samotnie.', 'You travel alone.'), cosmetic: { part: 'pet', value: 'none' } },
  { id: 'cos_pet_sowa', name: T('Sowa Pi', 'Pi the Owl'), type: 'cosmetic', icon: '🦉', rarity: 'rzadki', desc: T('Mądra sowa, która zna 100 cyfr liczby π.', 'A wise owl who knows 100 digits of π.'), cosmetic: { part: 'pet', value: 'owl' } },
  { id: 'cos_pet_kot', name: T('Kotek Sigma', 'Sigma the Kitten'), type: 'cosmetic', icon: '🐱', rarity: 'epicki', desc: T('Kot, który sumuje wszystko, co zobaczy.', 'A cat who adds up everything it sees.'), cosmetic: { part: 'pet', value: 'cat' } },
  { id: 'cos_pet_smoczek', name: T('Smoczek Delta', 'Delta the Dragonling'), type: 'cosmetic', icon: '🐉', rarity: 'epicki', desc: T('Mały smok liczący wyróżniki.', 'A little dragon that computes discriminants.'), cosmetic: { part: 'pet', value: 'dragon' } },
  { id: 'cos_pet_slimak', name: T('Ślimak Spirala', 'Spiral the Snail'), type: 'cosmetic', icon: '🐌', rarity: 'rzadki', desc: T('Jego muszla to spirala Fibonacciego.', 'Its shell is a Fibonacci spiral.'), cosmetic: { part: 'pet', value: 'snail' }, price: 300 },
  // efekty zaklęć
  { id: 'cos_spell_iskry', name: T('Efekt: Iskry', 'Effect: Sparks'), type: 'cosmetic', icon: '✨', rarity: 'zwykły', desc: T('Podstawowe iskry zaklęcia.', 'Basic spell sparks.'), cosmetic: { part: 'spell', value: 'sparks' } },
  { id: 'cos_spell_plomienie', name: T('Efekt: Płomienie', 'Effect: Flames'), type: 'cosmetic', icon: '🔥', rarity: 'epicki', desc: T('Zaklęcia płoną jak pochodnie.', 'Spells burn like torches.'), cosmetic: { part: 'spell', value: 'fire' } },
  { id: 'cos_spell_gwiazdy', name: T('Efekt: Gwiazdy', 'Effect: Stars'), type: 'cosmetic', icon: '🌠', rarity: 'epicki', desc: T('Zaklęcia rozsypują się w gwiazdy.', 'Spells scatter into stars.'), cosmetic: { part: 'spell', value: 'stars' } },
  { id: 'cos_spell_liczby', name: T('Efekt: Liczby', 'Effect: Numbers'), type: 'cosmetic', icon: '🔢', rarity: 'legendarny', desc: T('Zaklęcia złożone ze świecących cyfr.', 'Spells made of glowing digits.'), cosmetic: { part: 'spell', value: 'digits' } },
  { id: 'cos_spell_bable', name: T('Efekt: Bąbelki', 'Effect: Bubbles'), type: 'cosmetic', icon: '🫧', rarity: 'rzadki', desc: T('Zaklęcia jak mydlane bańki.', 'Spells like soap bubbles.'), cosmetic: { part: 'spell', value: 'bubbles' }, price: 160 },
];

export const ITEM_MAP = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<string, ItemDef>;

export const SLOT_NAMES: Record<string, string> = { wand: T('Różdżka', 'Wand'), book: T('Księga', 'Book'), amulet: T('Amulet', 'Amulet'), cloak: T('Peleryna', 'Cloak'), ring: T('Pierścień', 'Ring') };

export const DEFAULT_COSMETICS = ['cos_robe_default', 'cos_hat_default', 'cos_aura_none', 'cos_pet_none', 'cos_spell_iskry'];

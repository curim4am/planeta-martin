export interface Q { id: string; q: string; options: string[]; answer: number; why: string }

/** Pokémon kvíz – iba text, bez oficiálnej grafiky. */
export const POKE_QUIZ: Q[] = [
  { id: 'p1', q: 'Akého typu je Pikachu?', options: ['Ohnivý', 'Elektrický', 'Vodný', 'Trávový'], answer: 1, why: 'Pikachu je elektrický Pokémon – v lícach má elektrinu.' },
  { id: 'p2', q: 'Na koho sa vyvinie Charmander?', options: ['Charizard', 'Charmeleon', 'Squirtle', 'Vulpix'], answer: 1, why: 'Charmander → Charmeleon → Charizard.' },
  { id: 'p3', q: 'Ktorý Pokémon má v národnom Pokédexe číslo 1?', options: ['Pikachu', 'Mew', 'Bulbasaur', 'Eevee'], answer: 2, why: 'Bulbasaur je číslo 001.' },
  { id: 'p4', q: 'Na koho sa vyvinie Magikarp?', options: ['Gyarados', 'Goldeen', 'Dragonite', 'Lapras'], answer: 0, why: 'Z obyčajného Magikarpa vyrastie mocný Gyarados.' },
  { id: 'p5', q: 'Čo sa stane, keď Jigglypuff spieva?', options: ['Prší', 'Všetci zaspia', 'Rastú kvety', 'Zhasne svetlo'], answer: 1, why: 'Jeho pesnička uspáva každého, kto ju počuje.' },
  { id: 'p6', q: 'Akého typu je Squirtle?', options: ['Vodný', 'Ľadový', 'Normálny', 'Trávový'], answer: 0, why: 'Squirtle je vodná korytnačka.' },
  { id: 'p7', q: 'Do koľkých rôznych Pokémonov sa môže vyvinúť Eevee?', options: ['3', '5', '8', '10'], answer: 2, why: 'Eevee má 8 vývojov – napríklad Vaporeon, Jolteon a Flareon.' },
  { id: 'p8', q: 'Čo znamená slovo Pokémon?', options: ['Malý drak', 'Vreckové príšery', 'Silný bojovník', 'Kúzelný tvor'], answer: 1, why: 'Pokémon je skratka z anglického Pocket Monsters – vreckové príšery.' },
  { id: 'p9', q: 'Ktorý Pokémon je známy tým, že stále spí a blokuje cestu?', options: ['Snorlax', 'Psyduck', 'Onix', 'Slowpoke'], answer: 0, why: 'Snorlax je veľký spáč.' },
  { id: 'p10', q: 'Na koho sa vyvinie Pikachu?', options: ['Pichu', 'Raichu', 'Jolteon', 'Electabuzz'], answer: 1, why: 'Pikachu sa s Hromovým kameňom vyvinie na Raichu.' },
  { id: 'p11', q: 'Ktorý typ je silný proti ohnivému typu?', options: ['Trávový', 'Vodný', 'Chrobačí', 'Ľadový'], answer: 1, why: 'Voda hasí oheň – vodné útoky sú proti ohňu veľmi účinné.' },
  { id: 'p12', q: 'Z DNA ktorého Pokémona vznikol Mewtwo?', options: ['Mew', 'Ditto', 'Abra', 'Gengar'], answer: 0, why: 'Mewtwo bol vytvorený z DNA Mewa.' },
  { id: 'p13', q: 'Ktorý Pokémon má neustále bolesť hlavy?', options: ['Psyduck', 'Slowpoke', 'Pikachu', 'Meowth'], answer: 0, why: 'Psyduck si stále drží hlavu – bolí ho.' },
  { id: 'p14', q: 'Akého typu je Gengar?', options: ['Ohnivý a lietajúci', 'Duch a jed', 'Temný a oceľový', 'Psychický'], answer: 1, why: 'Gengar je duch aj jedovatý.' },
];

export interface Riddle { id: string; q: string; options: string[]; answer: number; why: string }

/** Hlavolamy pre zvedavé hlavy (3. ročník). */
export const RIDDLES: Riddle[] = [
  { id: 'r1', q: 'Ktoré číslo pokračuje? 2, 4, 8, 16, …', options: ['18', '24', '32', '20'], answer: 2, why: 'Každé číslo je dvojnásobok predchádzajúceho: 16 × 2 = 32.' },
  { id: 'r2', q: 'Slimák lezie zo studne hlbokej 10 m. Cez deň vylezie 3 m, v noci skĺzne 2 m. Kedy bude hore?', options: ['10. deň', '8. deň', '7. deň', '5. deň'], answer: 1, why: 'Po 7 dňoch je vo výške 7 m. Na 8. deň vylezie o 3 m – a je hore, skôr než stihne skĺznuť.' },
  { id: 'r3', q: '3 roboty postavia 3 LEGO autá za 3 minúty. Ako dlho bude 6 robotom trvať postaviť 6 áut?', options: ['6 minút', '3 minúty', '12 minút', '1 minúta'], answer: 1, why: 'Každý robot postaví jedno auto za 3 minúty – aj keď je robotov viac, stále to trvá 3 minúty.' },
  { id: 'r4', q: 'Na dvore sú sliepky a králiky. Spolu majú 5 hláv a 14 nôh. Koľko je králikov?', options: ['1', '2', '3', '4'], answer: 1, why: '2 králiky (8 nôh) + 3 sliepky (6 nôh) = 14 nôh a 5 hláv.' },
  { id: 'r5', q: 'Čo je ťažšie: kilogram peria, alebo kilogram kameňov?', options: ['Perie', 'Kamene', 'Rovnako', 'Nedá sa povedať'], answer: 2, why: 'Kilogram je kilogram – obe vážia rovnako.' },
  { id: 'r6', q: 'Koľko hrán má kocka?', options: ['6', '8', '12', '24'], answer: 2, why: 'Kocka má 6 stien, 8 vrcholov a 12 hrán.' },
  { id: 'r7', q: 'Vynásob všetky čísla na telefónnej klávesnici (0 až 9). Čo vyjde?', options: ['362 880', '45', '0', '3 628 800'], answer: 2, why: 'Medzi nimi je aj 0 – a čokoľvek krát 0 je 0.' },
  { id: 'r8', q: 'Astronautka Ema má 3 sestry. Každá sestra má jedného brata. Koľko detí je v rodine?', options: ['4', '5', '7', '8'], answer: 1, why: 'Ema + 3 sestry + 1 brat (spoločný pre všetky) = 5 detí.' },
  { id: 'r9', q: 'Ktoré číslo chýba? 1, 4, 9, 16, …, 36', options: ['20', '25', '30', '24'], answer: 1, why: 'Sú to štvorce: 1×1, 2×2, 3×3, 4×4, 5×5 = 25, 6×6.' },
  { id: 'r10', q: 'Pravá rukavica v zrkadle vyzerá ako…', options: ['pravá rukavica', 'ľavá rukavica', 'ponožka', 'nijako'], answer: 1, why: 'Zrkadlo vymení pravú a ľavú stranu.' },
  { id: 'r11', q: 'Raketa štartuje o 9:45 a letí 30 minút. Kedy pristane?', options: ['10:05', '10:15', '10:30', '9:75'], answer: 1, why: '9:45 + 15 minút = 10:00, plus ďalších 15 minút = 10:15.' },
  { id: 'r12', q: 'Koľko je polovica z polovice zo 100?', options: ['50', '25', '20', '10'], answer: 1, why: 'Polovica zo 100 je 50, polovica z 50 je 25.' },
];

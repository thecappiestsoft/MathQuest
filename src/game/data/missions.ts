import type { LandId, MissionDef, MissionStage } from '../types';
import { T } from '../i18n';

const story = (speaker: string, text: string): MissionStage => ({ type: 'story', speaker, text });
const puzzle = (title: string, text: string, count: number, topicIdx?: number[], difficulty?: 1 | 2 | 3): MissionStage => ({ type: 'puzzle', title, text, count, topicIdx, difficulty });
const battle = (enemy: string, text: string): MissionStage => ({ type: 'battle', enemy, text });
const explore = (title: string, text: string, choices: [string, string][], find: string): MissionStage => ({ type: 'explore', title, text, choices: choices.map(([label, outcome]) => ({ label, outcome })), find });

function m(land: LandId | null, n: string, kind: MissionDef['kind'], title: string, desc: string, goal: string, location: string | undefined, stages: MissionStage[], reward: MissionDef['reward'], requires: string[] = []): MissionDef {
  return { id: land ? `${land}_${n}` : n, land, kind, title, desc, goal, location, stages, reward, requires };
}

export const MISSIONS: MissionDef[] = [
  // ===================== DOLINA LICZB =====================
  m('dolina', 'm1', 'main', T('Zaginiony Kryształ', 'The Lost Crystal'), T('W pobliżu wioski odkryto magiczny kryształ, który przestał świecić. Strażniczka twierdzi, że można go naprawić, rozwiązując serię zagadek.', 'A magic crystal that stopped shining was found near the village. The Guardian says it can be repaired by solving a series of puzzles.'), T('Rozwiąż 3 zadania, pokonaj Liczbowego Goblina i odnajdź ukryty fragment kryształu.', 'Solve 3 tasks, defeat the Number Goblin and find the hidden crystal fragment.'), 'dolina_wioska', [
    story(T('Strażniczka Abaka', 'Abaca the Guardian'), T('Witaj, młody adepcie! Nasz Kryształ Sumy zgasł tej nocy. Bez niego mosty w Dolinie zaczną się rozpadać. Pomożesz?', 'Welcome, young adept! Our Crystal of Sums went dark last night. Without it the bridges in the Valley will start to crumble. Will you help?')),
    puzzle(T('Runy na krysztale', 'Runes on the crystal'), T('Na powierzchni kryształu pojawiły się trzy przygasłe runy. Każda rozbłyśnie, gdy poprawnie obliczysz jej wartość.', 'Three faded runes have appeared on the surface of the crystal. Each will light up when you correctly calculate its value.'), 3, [0]),
    battle('goblin', T('Z krzaków wyskakuje Liczbowy Goblin z odłamkiem kryształu w łapach!', 'The Number Goblin jumps out of the bushes with a crystal shard in its claws!')),
    explore(T('Ślady goblina', 'Goblin tracks'), T('Goblin uciekając zgubił część odłamków. Ślady prowadzą w dwie strony.', 'While fleeing, the goblin dropped some of the shards. The tracks lead in two directions.'), [[T('Idź wzdłuż strumienia', 'Follow the stream'), T('Przy strumieniu widzisz błysk w trawie.', 'By the stream you see a glint in the grass.')], [T('Sprawdź stary pień', 'Check the old tree stump'), T('W dziupli pnia coś świeci słabym światłem.', 'Something glows faintly in the hollow of the stump.')]], T('Fragment Kryształu Sumy', 'Fragment of the Crystal of Sums')),
    story(T('Strażniczka Abaka', 'Abaca the Guardian'), T('Kryształ znów świeci! Teraz wiem, że Akademia przysłała właściwą osobę.', 'The crystal shines again! Now I know the Academy sent the right person.')),
  ], { xp: 100, crystals: 25, items: ['cos_aura_niebieska'] }),
  m('dolina', 'm2', 'main', T('Most Właściwej Kolejności', 'The Bridge of Proper Order'), T('Kamienny Most rozpadł się, bo ktoś poprzestawiał jego kamienie. Trzeba ułożyć je zgodnie z kolejnością działań.', 'The Stone Bridge fell apart because someone rearranged its stones. They must be laid out in the order of operations.'), T('Rozwiąż 4 zadania z kolejności działań i pokonaj Strażnika Kolejności.', 'Solve 4 order-of-operations tasks and defeat the Guardian of Order.'), 'dolina_most', [
    story(T('Mostowy Kamieniarz', 'Bridge Mason'), T('Każdy kamień mostu to jedno działanie. Ułożone w złej kolejności – most się wali!', 'Every stone of the bridge is one operation. Laid in the wrong order – the bridge collapses!')),
    puzzle(T('Kamienie mostu', 'Bridge stones'), T('Odbuduj most, wykonując działania w poprawnej kolejności.', 'Rebuild the bridge by doing the operations in the correct order.'), 4, [1]),
    battle('straznik_kolejnosci', T('Na środku mostu stoi Strażnik Kolejności. „Najpierw nawiasy!” – ryczy.', 'The Guardian of Order stands in the middle of the bridge. “Brackets first!” he roars.')),
    story(T('Mostowy Kamieniarz', 'Bridge Mason'), T('Most stoi pewnie jak nigdy. Droga do młyna otwarta!', 'The bridge stands firmer than ever. The road to the mill is open!')),
  ], { xp: 120, crystals: 30, items: ['potion_hp'] }, ['dolina_m1']),
  m('dolina', 'm3', 'main', T('Bunt w Młynie', 'Mutiny at the Mill'), T('Mnożnik i Dzieleniec opanowali Młyn Mnożenia. Mąka zamienia się w ujemne liczby!', 'The Multiplier and the Divider have taken over the Multiplication Mill. The flour is turning into negative numbers!'), T('Odkryj sekret młyna, rozwiąż zadania z liczb całkowitych i pokonaj Mnożnika.', `Uncover the mill's secret, solve integer tasks and defeat the Multiplier.`), 'dolina_mlyn', [
    story(T('Młynarz Iloczyn', 'Miller Product'), T('Te potwory przestawiły koła młyna. Teraz mieli tylko liczby ujemne!', `Those monsters rearranged the mill's wheels. Now it grinds only negative numbers!`)),
    explore(T('Wnętrze młyna', 'Inside the mill'), T('Wchodzisz do młyna. Koła zębate kręcą się w przeciwne strony.', 'You enter the mill. The cogwheels turn in opposite directions.'), [[T('Wejdź po schodach na górę', 'Climb the stairs'), T('Na górze znajdujesz dźwignię z wyrytym znakiem minus.', 'At the top you find a lever engraved with a minus sign.')], [T('Zejdź do piwnicy', 'Go down to the cellar'), T('W piwnicy leży skrzynia z zamkiem liczbowym.', 'In the cellar there is a chest with a number lock.')]], T('Klucz Młynarza', `The Miller's Key`)),
    puzzle(T('Koła zębate', 'Cogwheels'), T('Ustaw koła młyna, obliczając wartości z liczbami całkowitymi.', `Set the mill's wheels by calculating values with integers.`), 3, [2]),
    battle('mnoznik', T('Mnożnik wyskakuje spomiędzy kół zębatych!', 'The Multiplier leaps out from between the cogwheels!')),
  ], { xp: 140, crystals: 35, items: ['wand_oak'] }, ['dolina_m2']),
  m('dolina', 'boss', 'main', T('Władca Chaosu Arytmetycznego', 'Lord of Arithmetic Chaos'), T('Czas zmierzyć się z tym, który pomieszał wszystkie działania w Dolinie. Jego zamek stoi na wzgórzu.', 'Time to face the one who mixed up all the operations in the Valley. His castle stands on the hill.'), T('Pokonaj Władcę Chaosu Arytmetycznego i odzyskaj Fragment Działań.', 'Defeat the Lord of Arithmetic Chaos and recover the Fragment of Operations.'), 'dolina_zamek', [
    story(T('Strażniczka Abaka', 'Abaca the Guardian'), T('Władca Chaosu ukradł pierwszy fragment Mocy Liczb. Pamiętaj: spokój i dokładność są silniejsze niż chaos.', 'The Lord of Chaos stole the first fragment of the Power of Numbers. Remember: calm and accuracy are stronger than chaos.')),
    puzzle(T('Brama zamku', 'Castle gate'), T('Brama otwiera się tylko przed tymi, którzy poprawnie liczą.', 'The gate opens only for those who calculate correctly.'), 2),
    battle('wladca_chaosu', T('W sali tronowej czeka Władca Chaosu. Wokół niego wirują pomieszane znaki działań!', 'The Lord of Chaos waits in the throne room. Jumbled operation signs whirl around him!')),
    story(T('Władca Chaosu', 'Lord of Chaos'), T('Nie… moje działania… znów są w porządku! Weź ten fragment… ale Entropion i tak zwycięży…', 'No… my operations… are in order again! Take this fragment… but Entropion will win anyway…')),
  ], { xp: 250, crystals: 60, items: ['amulet_health'] }, ['dolina_m3']),
  m('dolina', 'side1', 'side', T('Zgubione Owce Pasterza', `The Shepherd's Lost Sheep`), T('Pasterz liczy owce, ale ciągle wychodzi mu inny wynik. Pomóż mu.', 'The shepherd counts his sheep but keeps getting a different result. Help him.'), T('Rozwiąż 5 zadań z działań.', 'Solve 5 arithmetic tasks.'), 'dolina_laka', [
    story(T('Pasterz Rachuś', 'Shepherd Tally'), T('Rano było ich 48, potem 6 uciekło, a potem przyszło 3 razy po 4… Ile mam owiec?!', 'This morning there were 48, then 6 ran away, then 3 groups of 4 came back… How many sheep do I have?!')),
    puzzle(T('Liczenie owiec', 'Counting sheep'), T('Pomóż pasterzowi policzyć stado.', 'Help the shepherd count the flock.'), 5, [0, 1]),
  ], { xp: 80, crystals: 20, items: ['potion_mp'] }, ['dolina_m1']),

  // ===================== WYSPY UŁAMKÓW =====================
  m('wyspy', 'm1', 'main', T('Rozbite Łodzie', 'Broken Boats'), T('Łodzie w Przystani Połówek rozpadły się na części. Trzeba je złożyć w całość.', 'The boats in Halves Harbour have broken into pieces. They need to be put back together.'), T('Rozwiąż 3 zadania z ułamków i pokonaj Połownika.', 'Solve 3 fraction tasks and defeat the Halfling.'), 'wyspy_przystan', [
    story(T('Kapitan Ćwiartka', 'Captain Quarter'), T('Ahoj! Połownik poprzecinał nasze łodzie na kawałki. Złóż je, a popłyniemy dalej!', 'Ahoy! The Halfling cut our boats into pieces. Put them together and we will sail on!')),
    puzzle(T('Kawałki łodzi', 'Boat pieces'), T('Każda łódź składa się z ułamkowych części. Oblicz, jak je połączyć.', 'Each boat is made of fractional parts. Work out how to join them.'), 3, [0]),
    battle('polownik', T('Połownik wynurza się z wody i chce przepołowić twoją łódź!', 'The Halfling emerges from the water and wants to cut your boat in half!')),
  ], { xp: 150, crystals: 35, items: ['cos_robe_morska'] }, ['dolina_boss']),
  m('wyspy', 'm2', 'main', T('Zamieszanie na Targu', 'Chaos at the Market'), T('Procentowy Potwór zmienia ceny na Targu Procentów. Kupcy są zrozpaczeni.', 'The Percentage Monster keeps changing prices at the Percentage Market. The merchants are in despair.'), T('Odkryj prawdziwe ceny, rozwiąż zadania z procentów i pokonaj Procentowego Potwora.', 'Discover the real prices, solve percentage tasks and defeat the Percentage Monster.'), 'wyspy_targ', [
    story(T('Kupiec Promil', 'Merchant Permille'), T('Wczoraj eliksir kosztował 80 kryształów, dziś podobno o 25% więcej… A może mniej? Nic już nie wiem!', 'Yesterday an elixir cost 80 crystals, today apparently 25% more… Or was it less? I have no idea any more!')),
    explore(T('Stragany', 'Market stalls'), T('Między straganami ktoś zostawił stare księgi rachunkowe.', 'Someone left old account books between the stalls.'), [[T('Przejrzyj księgę kupca', `Look through the merchant's ledger`), T('Na marginesie widzisz zapiski procentowe.', 'In the margin you see notes about percentages.')], [T('Zajrzyj pod ladę', 'Look under the counter'), T('Pod ladą leży sakiewka z pieczęcią targu.', 'Under the counter lies a purse with the market seal.')]], T('Pieczęć Targu', 'Market Seal')),
    puzzle(T('Prawdziwe ceny', 'Real prices'), T('Oblicz poprawne ceny i procenty.', 'Calculate the correct prices and percentages.'), 3, [2, 1]),
    battle('procentowy_potwor', T('Procentowy Potwór pożera wszystkie metki z cenami!', 'The Percentage Monster is devouring all the price tags!')),
  ], { xp: 160, crystals: 40, items: ['book_hints'] }, ['wyspy_m1']),
  m('wyspy', 'm3', 'main', T('Światło Latarni', 'Light of the Lighthouse'), T('Latarnia Proporcji świeci za słabo – statki gubią drogę. Rozdzielacz rozregulował jej soczewki.', `The Lighthouse of Proportions shines too weakly – ships are losing their way. The Splitter has misaligned its lenses.`), T('Rozwiąż zadania z proporcji i pokonaj Rozdzielacza.', 'Solve proportion tasks and defeat the Splitter.'), 'wyspy_latarnia', [
    story(T('Latarniczka Skala', 'Lighthouse Keeper Scale'), T('Soczewki muszą stać w idealnych proporcjach. Inaczej światło się rozprasza.', 'The lenses must be set in perfect proportion. Otherwise the light scatters.')),
    puzzle(T('Soczewki', 'Lenses'), T('Ustaw soczewki latarni, rozwiązując proporcje.', `Set the lighthouse's lenses by solving proportions.`), 4, [3, 1]),
    battle('rozdzielacz', T('Rozdzielacz czai się na szczycie latarni!', 'The Splitter lurks at the top of the lighthouse!')),
  ], { xp: 170, crystals: 45, items: ['potion_hp', 'potion_hp'] }, ['wyspy_m2']),
  m('wyspy', 'boss', 'main', T('Król Niepełnych Całości', 'King of Incomplete Wholes'), T('Król zabrał wszystkim po kawałku – teraz nic nie jest całe. Czas odzyskać Fragment Części.', 'The King took a piece from everyone – now nothing is whole. Time to recover the Fragment of Parts.'), T('Pokonaj Króla Niepełnych Całości.', 'Defeat the King of Incomplete Wholes.'), 'wyspy_palac', [
    story(T('Kapitan Ćwiartka', 'Captain Quarter'), T('Pałac Króla unosi się nad chmurami. Przepłyniemy tam po kryształowym moście!', `The King's Palace floats above the clouds. We will get there over the crystal bridge!`)),
    puzzle(T('Kryształowe schody', 'Crystal stairs'), T('Każdy stopień to ułamek. Wejdź na górę!', 'Every step is a fraction. Climb to the top!'), 2),
    battle('krol_niepelnych', T('Król Niepełnych Całości zasiada na tronie złożonym z odłamków!', 'The King of Incomplete Wholes sits on a throne made of shards!')),
    story(T('Król Niepełnych Całości', 'King of Incomplete Wholes'), T('Ja… czuję się… cały? Weź fragment. Może całość jest lepsza niż kawałki…', 'I… feel… whole? Take the fragment. Perhaps the whole is better than the pieces…')),
  ], { xp: 280, crystals: 70, items: ['cloak_travel'] }, ['wyspy_m3']),
  m('wyspy', 'side1', 'side', T('Przepis na Eliksir', 'Elixir Recipe'), T('Alchemiczka musi przeliczyć przepis na większy kocioł.', 'The alchemist must scale a recipe up for a bigger cauldron.'), T('Rozwiąż 4 zadania.', 'Solve 4 tasks.'), 'wyspy_rafa', [
    story(T('Alchemiczka Promila', 'Alchemist Promilla'), T('Przepis jest na 4 porcje, a ja potrzebuję 10! Pomożesz przeliczyć?', 'The recipe is for 4 portions, and I need 10! Will you help me recalculate?')),
    puzzle(T('Przeliczanie przepisu', 'Scaling the recipe'), T('Przelicz składniki eliksiru.', `Recalculate the elixir's ingredients.`), 4),
  ], { xp: 90, crystals: 25, items: ['potion_mp', 'potion_hp'] }, ['wyspy_m1']),

  // ===================== GÓRY GEOMETRII =====================
  m('gory', 'm1', 'main', T('Mapa Przełęczy', 'Map of the Pass'), T('Mierniczy nie mogą wyznaczyć bezpiecznej trasy przez przełęcz. Potrzebują twoich obliczeń.', 'The surveyors cannot mark a safe route through the pass. They need your calculations.'), T('Oblicz obwody i pola oraz pokonaj Trójkątnego Golema.', 'Calculate perimeters and areas and defeat the Triangular Golem.'), 'gory_przelecz', [
    story(T('Mierniczy Cyrkiel', 'Surveyor Compass'), T('Musimy wiedzieć, ile liny potrzeba wokół każdej skały i ile miejsca na obóz.', 'We need to know how much rope is needed around each rock and how much space there is for the camp.')),
    puzzle(T('Pomiary', 'Measurements'), T('Wykonaj pomiary terenu.', 'Survey the terrain.'), 3, [0]),
    battle('trojkatny_golem', T('Skały się poruszają – to Trójkątny Golem!', `The rocks are moving – it's the Triangular Golem!`)),
  ], { xp: 190, crystals: 45, items: ['cos_hat_kaptur'] }, ['wyspy_boss']),
  m('gory', 'm2', 'main', T('Tajemnica Świątyni', 'Secret of the Temple'), T('W Świątyni Trójkątów ukryto starożytną wiedzę o kątach.', 'Ancient knowledge of angles is hidden in the Temple of Triangles.'), T('Zbadaj świątynię, rozwiąż zagadki kątów i pokonaj Piramidalnego Tytana.', 'Explore the temple, solve the angle riddles and defeat the Pyramid Titan.'), 'gory_swiatynia', [
    story(T('Kapłanka Hipotenuza', 'Priestess Hypotenuse'), T('Świątynia otwiera się tylko przed tymi, którzy rozumieją trójkąty.', 'The temple opens only to those who understand triangles.')),
    explore(T('Korytarze świątyni', 'Temple corridors'), T('Korytarz rozwidla się na dwa trójkątne przejścia.', 'The corridor splits into two triangular passages.'), [[T('Przejście ostrokątne', 'Acute passage'), T('Ściany pokrywają ryty z kątami ostrymi.', 'The walls are covered with carvings of acute angles.')], [T('Przejście prostokątne', 'Right-angled passage'), T('Na posadzce wyryto twierdzenie Pitagorasa.', 'The Pythagorean theorem is carved into the floor.')]], T('Kamienna Tablica Kątów', 'Stone Tablet of Angles')),
    puzzle(T('Zagadki kątów', 'Angle riddles'), T('Rozwiąż zagadki wyryte w kamieniu.', 'Solve the riddles carved in stone.'), 3, [2, 0]),
    battle('piramidalny_tytan', T('Z posadzki wynurza się Piramidalny Tytan!', 'The Pyramid Titan rises from the floor!')),
  ], { xp: 200, crystals: 50, items: ['wand_crystal'] }, ['gory_m1']),
  m('gory', 'm3', 'main', T('Zalana Kopalnia', 'The Flooded Mine'), T('Kopalnię Objętości zalała woda. Trzeba obliczyć, ile wody wypompować.', 'Water has flooded the Volume Mine. We need to calculate how much water to pump out.'), T('Oblicz objętości i pokonaj Sześciennego Strażnika.', 'Calculate volumes and defeat the Cubic Guardian.'), 'gory_kopalnia', [
    story(T('Górnik Sześcian', 'Miner Cube'), T('Szyby mają kształt prostopadłościanów. Ile wody się w nich mieści?', 'The shafts are shaped like cuboids. How much water do they hold?')),
    puzzle(T('Objętości szybów', 'Shaft volumes'), T('Oblicz objętości.', 'Calculate the volumes.'), 4, [1]),
    battle('szescienny_straznik', T('Sześcienny Strażnik blokuje wyjście z kopalni!', 'The Cubic Guardian blocks the mine exit!')),
  ], { xp: 210, crystals: 55, items: ['potion_hp', 'crystal_shield'] }, ['gory_m2']),
  m('gory', 'boss', 'main', T('Władca Geometrii', 'Lord of Geometry'), T('Władca Geometrii zamknął Fragment Kształtu w kryształowym wielościanie na szczycie.', 'The Lord of Geometry has locked the Fragment of Shape inside a crystal polyhedron on the peak.'), T('Pokonaj Władcę Geometrii.', 'Defeat the Lord of Geometry.'), 'gory_szczyt', [
    story(T('Mierniczy Cyrkiel', 'Surveyor Compass'), T('Szczyt Wielościanu jest bardzo wysoko. Uważaj na każdy krok – i każdy wymiar.', 'Polyhedron Peak is very high. Watch every step – and every dimension.')),
    puzzle(T('Wspinaczka', 'The climb'), T('Wejdź na szczyt, obliczając kolejne odcinki.', 'Climb to the top by calculating each section.'), 2),
    battle('wladca_geometrii', T('Władca Geometrii otacza się kryształowymi bryłami!', 'The Lord of Geometry surrounds himself with crystal solids!')),
    story(T('Władca Geometrii', 'Lord of Geometry'), T('Twoje obliczenia są… precyzyjne. Fragment jest twój.', 'Your calculations are… precise. The fragment is yours.')),
  ], { xp: 320, crystals: 80, items: ['amulet_pitagoras'] }, ['gory_m3']),
  m('gory', 'side1', 'side', T('Nowy Dach Schroniska', 'A New Roof for the Hostel'), T('Schronisko potrzebuje nowego dachu i podłogi.', 'The mountain hostel needs a new roof and floor.'), T('Rozwiąż 4 zadania z geometrii.', 'Solve 4 geometry tasks.'), 'gory_oboz', [
    story(T('Schroniskowa Bryła', 'Hostel Keeper Prism'), T('Ile desek potrzeba na podłogę? Ile blachy na dach? Pomóż!', 'How many planks for the floor? How much sheet metal for the roof? Help!')),
    puzzle(T('Remont', 'Renovation'), T('Oblicz potrzebne materiały.', 'Calculate the materials needed.'), 4),
  ], { xp: 110, crystals: 30, items: ['cos_pet_sowa'] }, ['gory_m1']),

  // ===================== MIASTO ALGEBRY =====================
  m('miasto', 'm1', 'main', T('Zamknięta Brama', 'The Locked Gate'), T('Brama Zmiennych zamknęła się. Otworzy ją tylko ten, kto upraszcza wyrażenia.', 'The Gate of Variables has closed. Only someone who can simplify expressions can open it.'), T('Rozwiąż 3 zadania i pokonaj Nieznaną X.', 'Solve 3 tasks and defeat the Unknown X.'), 'miasto_rynek', [
    story(T('Odźwierny Ypsilon', 'Gatekeeper Upsilon'), T('Brama ma zamek algebraiczny. Każde wyrażenie trzeba uprościć lub obliczyć.', 'The gate has an algebraic lock. Each expression must be simplified or evaluated.')),
    puzzle(T('Zamek algebraiczny', 'Algebraic lock'), T('Rozwiąż zagadki zamka.', `Solve the lock's riddles.`), 3, [0, 1]),
    battle('nieznana_x', T('Nieznana X materializuje się przed bramą!', 'The Unknown X materialises in front of the gate!')),
  ], { xp: 230, crystals: 55, items: ['ring_diligence'] }, ['gory_boss']),
  m('miasto', 'm2', 'main', T('Piętra Wieży', 'Floors of the Tower'), T('Wieża Równań ma wiele pięter. Każde otwiera rozwiązane równanie.', 'The Tower of Equations has many floors. Each one is opened by a solved equation.'), T('Zbadaj bibliotekę, rozwiąż równania i pokonaj Równaniowego Cienia.', 'Explore the library, solve equations and defeat the Equation Shadow.'), 'miasto_wieza', [
    story(T('Bibliotekarka Delta', 'Librarian Delta'), T('W bibliotece ukryto klucz do wieży. Szukaj między regałami!', 'The key to the tower is hidden in the library. Search between the shelves!')),
    explore(T('Regały biblioteki', 'Library shelves'), T('Regały ciągną się aż po sufit.', 'The shelves stretch all the way to the ceiling.'), [[T('Regał z równaniami', 'The equations shelf'), T('Między księgami tkwi klucz z wygrawerowanym znakiem =.', 'A key engraved with the = sign is stuck between the books.')], [T('Regał z funkcjami', 'The functions shelf'), T('Za księgą o funkcjach leży mapa pięter wieży.', 'Behind a book about functions lies a map of the tower floors.')]], T('Klucz do Wieży', 'Key to the Tower')),
    puzzle(T('Piętra wieży', 'Tower floors'), T('Rozwiąż równania, aby otworzyć kolejne piętra.', 'Solve equations to open the next floors.'), 4, [1, 2, 0]),
    battle('rownaniowy_cien', T('Na szczycie wieży czeka Równaniowy Cień!', 'The Equation Shadow waits at the top of the tower!')),
  ], { xp: 240, crystals: 60, items: ['potion_mp', 'potion_mp'] }, ['miasto_m1']),
  m('miasto', 'm3', 'main', T('Kryzys w Ratuszu', 'Crisis at the Town Hall'), T('Radni nie mogą uchwalić budżetu – układy równań się nie zgadzają.', `The councillors can't pass the budget – the systems of equations don't add up.`), T('Rozwiąż zadania i pokonaj Strażnika Zmiennych.', 'Solve the tasks and defeat the Keeper of Variables.'), 'miasto_ratusz', [
    story(T('Burmistrz Układ', 'Mayor System'), T('Mamy dwa równania i dwie niewiadome, a nikt nie umie ich rozwiązać!', 'We have two equations and two unknowns, and nobody can solve them!')),
    puzzle(T('Budżet miasta', 'City budget'), T('Pomóż rozwiązać problemy miasta.', `Help solve the city's problems.`), 4, [2, 3, 1]),
    battle('straznik_zmiennych', T('Strażnik Zmiennych nie pozwala opuścić ratusza!', 'The Keeper of Variables will not let you leave the town hall!')),
  ], { xp: 250, crystals: 65, items: ['cloak_fractal'] }, ['miasto_m2']),
  m('miasto', 'boss', 'main', T('Arcymag Algebry', 'Archmage of Algebra'), T('Arcymag zamienił wszystkie liczby miasta w niewiadome. Czas przywrócić im wartości.', `The Archmage turned all the city's numbers into unknowns. Time to give them back their values.`), T('Pokonaj Arcymaga Algebry.', 'Defeat the Archmage of Algebra.'), 'miasto_cytadela', [
    story(T('Odźwierny Ypsilon', 'Gatekeeper Upsilon'), T('Arcymag był kiedyś nauczycielem w Akademii. Entropion go omamił.', 'The Archmage was once a teacher at the Academy. Entropion bewitched him.')),
    puzzle(T('Mury cytadeli', 'Citadel walls'), T('Przełam zaklęcia ochronne cytadeli.', `Break the citadel's protective spells.`), 2),
    battle('arcymag_algebry', T('Arcymag Algebry unosi się nad tablicą pełną równań!', 'The Archmage of Algebra hovers above a board full of equations!')),
    story(T('Arcymag Algebry', 'Archmage of Algebra'), T('Przypomniało mi to, dlaczego pokochałem algebrę… Weź fragment i zatrzymaj Entropiona.', 'That reminded me why I fell in love with algebra… Take the fragment and stop Entropion.')),
  ], { xp: 360, crystals: 90, items: ['book_great'] }, ['miasto_m3']),
  m('miasto', 'side1', 'side', T('Zagadka Fontanny', 'The Fountain Riddle'), T('Fontanna w parku tryska zgodnie z wykresem funkcji – ale coś się zepsuło.', 'The fountain in the park sprays along the graph of a function – but something has broken.'), T('Rozwiąż 4 zadania.', 'Solve 4 tasks.'), 'miasto_park', [
    story(T('Ogrodnik Wykres', 'Gardener Graph'), T('Woda ma płynąć po prostej, a płynie zygzakiem!', 'The water should flow in a straight line, but it zigzags!')),
    puzzle(T('Naprawa fontanny', 'Fixing the fountain'), T('Wyreguluj fontannę.', 'Adjust the fountain.'), 4),
  ], { xp: 130, crystals: 35, items: ['cos_robe_rubin'] }, ['miasto_m1']),

  // ===================== KOSMOS =====================
  m('kosmos', 'm1', 'main', T('Zbłąkana Planeta', 'The Stray Planet'), T('Planeta Parabola zboczyła z orbity. Trzeba wyznaczyć jej położenie.', 'Planet Parabola has drifted off its orbit. Its position must be determined.'), T('Rozwiąż zadania i pokonaj Kosmicznego Logarytma.', 'Solve the tasks and defeat the Cosmic Logarithm.'), 'kosmos_planeta', [
    story(T('Astronomka Orbita', 'Astronomer Orbit'), T('Orbita jest opisana funkcją. Wyznacz punkty, a naprowadzimy planetę!', 'The orbit is described by a function. Find the points and we will guide the planet back!')),
    puzzle(T('Wyznaczanie orbity', 'Determining the orbit'), T('Oblicz parametry orbity.', 'Calculate the orbit parameters.'), 3, [0, 4]),
    battle('kosmiczny_logarytm', T('Kosmiczny Logarytm zakrzywia przestrzeń wokół planety!', 'The Cosmic Logarithm bends space around the planet!')),
  ], { xp: 270, crystals: 65, items: ['cos_hat_gwiezdny'] }, ['miasto_boss']),
  m('kosmos', 'm2', 'main', T('Fala w Mgławicy', 'A Wave in the Nebula'), T('Trygonometryczny Smok wywołał fale, które rozrywają statki.', 'The Trigonometric Dragon has stirred up waves that tear ships apart.'), T('Zbadaj mgławicę i pokonaj Trygonometrycznego Smoka.', 'Explore the nebula and defeat the Trigonometric Dragon.'), 'kosmos_pas', [
    story(T('Pilotka Sinusoida', 'Pilot Sinusoid'), T('Fale mają stały okres. Jeśli je obliczysz, przelecimy między nimi.', 'The waves have a constant period. If you calculate them, we can fly between them.')),
    explore(T('Lot przez mgławicę', 'Flight through the nebula'), T('Statek wlatuje w różową mgławicę.', 'The ship flies into a pink nebula.'), [[T('Leć wzdłuż grzbietu fali', 'Fly along the wave crest'), T('Na szczycie fali unosi się świecący obiekt.', 'A glowing object floats at the top of the wave.')], [T('Leć przez dolinę fali', 'Fly through the wave trough'), T('W dolinie fali dryfuje kapsuła ratunkowa.', 'An escape pod drifts in the trough of the wave.')]], T('Gwiezdny Kompas', 'Star Compass')),
    puzzle(T('Nawigacja', 'Navigation'), T('Oblicz kurs statku.', `Calculate the ship's course.`), 3, [1, 2]),
    battle('trygonometryczny_smok', T('Trygonometryczny Smok wyłania się z mgławicy!', 'The Trigonometric Dragon emerges from the nebula!')),
  ], { xp: 280, crystals: 70, items: ['wand_star'] }, ['kosmos_m1']),
  m('kosmos', 'm3', 'main', T('Ciche Obserwatorium', 'The Silent Observatory'), T('Obserwatorium przestało odbierać sygnały z gwiazd.', 'The observatory has stopped receiving signals from the stars.'), T('Rozwiąż zadania i pokonaj Strażnika Ciągów.', 'Solve the tasks and defeat the Keeper of Sequences.'), 'kosmos_obserwatorium', [
    story(T('Astronomka Orbita', 'Astronomer Orbit'), T('Sygnały przychodzą w ciągach, a ich siła rośnie logarytmicznie. Pomóż je odczytać.', 'The signals arrive in sequences, and their strength grows logarithmically. Help decode them.')),
    puzzle(T('Sygnały gwiazd', 'Star signals'), T('Odczytaj sygnały.', 'Decode the signals.'), 4, [2, 3]),
    battle('straznik_ciagow', T('Strażnik Ciągów blokuje anteny!', 'The Keeper of Sequences is blocking the antennas!')),
  ], { xp: 290, crystals: 75, items: ['crystal_shield', 'potion_hp'] }, ['kosmos_m2']),
  m('kosmos', 'boss', 'main', T('Pożeracz Wymiarów', 'Devourer of Dimensions'), T('Pożeracz Wymiarów wciąga osie współrzędnych do swojej otchłani.', 'The Devourer of Dimensions is pulling the coordinate axes into its abyss.'), T('Pokonaj Pożeracza Wymiarów.', 'Defeat the Devourer of Dimensions.'), 'kosmos_otchlan', [
    story(T('Pilotka Sinusoida', 'Pilot Sinusoid'), T('Otchłań jest tuż przed nami. Trzymaj się mocno!', 'The abyss is right in front of us. Hold on tight!')),
    puzzle(T('Horyzont zdarzeń', 'Event horizon'), T('Ustabilizuj statek przed otchłanią.', 'Stabilise the ship before the abyss.'), 2),
    battle('pozeracz_wymiarow', T('Pożeracz Wymiarów otwiera paszczę pełną gwiazd!', 'The Devourer of Dimensions opens a maw full of stars!')),
    story(T('Pożeracz Wymiarów', 'Devourer of Dimensions'), T('Osie… wracają na swoje miejsce… Fragment Przestrzeni jest twój.', 'The axes… are returning to their places… The Fragment of Space is yours.')),
  ], { xp: 400, crystals: 100, items: ['ring_sage'] }, ['kosmos_m3']),
  m('kosmos', 'side1', 'side', T('Zagubiony Satelita', 'The Lost Satellite'), T('Satelita Akademii zgubił swoją pozycję.', `The Academy's satellite has lost its position.`), T('Rozwiąż 4 zadania.', 'Solve 4 tasks.'), 'kosmos_portal', [
    story(T('Inżynier Wektor', 'Engineer Vector'), T('Satelita nadaje z dziwnych współrzędnych. Pomożesz go namierzyć?', 'The satellite is transmitting from strange coordinates. Will you help track it?')),
    puzzle(T('Namierzanie', 'Tracking'), T('Wyznacz położenie satelity.', `Determine the satellite's position.`), 4),
  ], { xp: 150, crystals: 40, items: ['cos_pet_smoczek'] }, ['kosmos_m1']),

  // ===================== TWIERDZA =====================
  m('twierdza', 'm1', 'main', T('Zafałszowane Tabele', 'Falsified Tables'), T('W Sali Tabel ktoś zamienił dane. Trzeba policzyć je od nowa.', 'Someone swapped the data in the Hall of Tables. It all has to be recalculated.'), T('Oblicz statystyki i pokonaj Kostkowego Strażnika.', 'Calculate the statistics and defeat the Dice Guardian.'), 'twierdza_sala', [
    story(T('Kronikarz Średni', 'Chronicler Mean'), T('Wszystkie średnie są błędne! Ktoś chce, by twierdza podejmowała złe decyzje.', 'All the averages are wrong! Someone wants the fortress to make bad decisions.')),
    puzzle(T('Nowe obliczenia', 'New calculations'), T('Przelicz dane.', 'Recalculate the data.'), 3, [0, 2]),
    battle('kostkowy_straznik', T('Kostkowy Strażnik toczy się w twoją stronę!', 'The Dice Guardian is rolling towards you!')),
  ], { xp: 310, crystals: 75, items: ['cos_aura_ognista'] }, ['kosmos_boss']),
  m('twierdza', 'm2', 'main', T('Wieża Kostek', 'Tower of Dice'), T('Magiczne kostki w wieży przestały być uczciwe – ktoś je zaczarował.', 'The magic dice in the tower are no longer fair – someone has bewitched them.'), T('Zbadaj wieżę, rozwiąż zadania z prawdopodobieństwa i pokonaj Wykresową Zjawę.', 'Explore the tower, solve probability tasks and defeat the Chart Phantom.'), 'twierdza_kostnica', [
    story(T('Kronikarz Średni', 'Chronicler Mean'), T('Uczciwa kostka ma równe szanse na każdą ścianę. Sprawdź, czy tak jest.', 'A fair die has an equal chance for every face. Check whether that is true.')),
    explore(T('Schody wieży', 'Tower stairs'), T('Kręte schody prowadzą w górę i w dół.', 'Winding stairs lead up and down.'), [[T('Idź w górę', 'Go up'), T('Na górze stoi skrzynia pełna kostek.', 'At the top stands a chest full of dice.')], [T('Idź w dół', 'Go down'), T('W lochu leży stara księga rachunku prawdopodobieństwa.', 'In the dungeon lies an old book on probability.')]], T('Uczciwa Kostka', 'The Fair Die')),
    puzzle(T('Badanie kostek', 'Testing the dice'), T('Oblicz prawdopodobieństwa.', 'Calculate the probabilities.'), 3, [1, 2]),
    battle('wykresowa_zjawa', T('Wykresowa Zjawa wyłania się z przekłamanego wykresu!', 'The Chart Phantom rises from a falsified chart!')),
  ], { xp: 320, crystals: 80, items: ['potion_hp', 'potion_mp', 'crystal_shield'] }, ['twierdza_m1']),
  m('twierdza', 'm3', 'main', T('Galeria Wykresów', 'Gallery of Charts'), T('Wykresy w galerii pokazują nieprawdziwe dane. Trzeba je przeanalizować.', 'The charts in the gallery show false data. They need to be analysed.'), T('Rozwiąż zadania i pokonaj Medianę Mimika.', 'Solve the tasks and defeat the Median Mimic.'), 'twierdza_galeria', [
    story(T('Kustoszka Histogram', 'Curator Histogram'), T('Każdy wykres musi mówić prawdę. Pomóż mi to sprawdzić.', 'Every chart must tell the truth. Help me check it.')),
    puzzle(T('Analiza wykresów', 'Chart analysis'), T('Przeanalizuj dane z wykresów.', 'Analyse the data in the charts.'), 4, [2, 3, 0]),
    battle('mediana_mimik', T('Jeden z wykresów ożywa – to Mediana Mimik!', `One of the charts comes to life – it's the Median Mimic!`)),
  ], { xp: 330, crystals: 85, items: ['cos_robe_zlota'] }, ['twierdza_m2']),
  m('twierdza', 'boss', 'main', T('Mistrz Losowości', 'Master of Randomness'), T('Mistrz Losowości chce przekonać świat, że nic nie da się przewidzieć.', 'The Master of Randomness wants to convince the world that nothing can be predicted.'), T('Pokonaj Mistrza Losowości.', 'Defeat the Master of Randomness.'), 'twierdza_tron', [
    story(T('Kronikarz Średni', 'Chronicler Mean'), T('Pokaż mu, że matematyka potrafi opisać nawet przypadek!', 'Show him that mathematics can describe even chance!')),
    puzzle(T('Koło Możliwości', 'Wheel of Possibilities'), T('Zatrzymaj koło, obliczając szanse.', 'Stop the wheel by calculating the odds.'), 2),
    battle('mistrz_losowosci', T('Mistrz Losowości kręci ogromnym Kołem Możliwości!', 'The Master of Randomness spins the huge Wheel of Possibilities!')),
    story(T('Mistrz Losowości', 'Master of Randomness'), T('Prawdopodobieństwo… nie jest chaosem. Masz rację. Weź ostatni fragment.', 'Probability… is not chaos. You are right. Take the last fragment.')),
  ], { xp: 450, crystals: 110, items: ['cos_hat_korona'] }, ['twierdza_m3']),
  m('twierdza', 'side1', 'side', T('Ankieta Twierdzy', 'Fortress Survey'), T('Mieszkańcy twierdzy wypełnili ankietę – trzeba ją opracować.', 'The residents of the fortress filled in a survey – it needs to be processed.'), T('Rozwiąż 4 zadania.', 'Solve 4 tasks.'), 'twierdza_archiwum', [
    story(T('Kustoszka Histogram', 'Curator Histogram'), T('Mam setki ankiet. Pomożesz mi policzyć wyniki?', 'I have hundreds of surveys. Will you help me count the results?')),
    puzzle(T('Opracowanie ankiety', 'Processing the survey'), T('Policz wyniki ankiety.', 'Count the survey results.'), 4),
  ], { xp: 170, crystals: 45, items: ['cos_pet_kot'] }, ['twierdza_m1']),

  // ===================== FINAŁ I MISJE SPECJALNE =====================
  m(null, 'final_entropion', 'main', T('Serce Chaosu', 'Heart of Chaos'), T('Wszystkie sześć fragmentów Mocy Liczb jest w twoich rękach. Entropion czeka w Sercu Chaosu.', 'All six fragments of the Power of Numbers are in your hands. Entropion waits in the Heart of Chaos.'), T('Pokonaj Entropiona i przywróć równowagę światu.', 'Defeat Entropion and restore balance to the world.'), undefined, [
    story(T('Rektor Akademii', 'Rector of the Academy'), T('Fragmenty łączą się w twoich dłoniach! Moc Liczb znów jest cała – ale Entropion nie podda się bez walki.', 'The fragments are merging in your hands! The Power of Numbers is whole again – but Entropion will not give up without a fight.')),
    puzzle(T('Połączenie fragmentów', 'Joining the fragments'), T('Każdy fragment reaguje na zadanie ze swojej krainy.', 'Each fragment responds to a task from its own realm.'), 3),
    battle('entropion', T('Entropion, Pan Chaosu, wyłania się z wiru niepewności!', 'Entropion, Lord of Chaos, emerges from a whirl of uncertainty!')),
    story(T('Rektor Akademii', 'Rector of the Academy'), T('Udało się! Moc Liczb świeci nad całym światem. Od dziś jesteś Mistrzem Matemagii!', 'You did it! The Power of Numbers shines over the whole world. From today you are a Master of Mathemagic!')),
  ], { xp: 800, crystals: 250, items: ['cos_aura_teczowa', 'cos_spell_liczby'] }, ['dolina_boss', 'wyspy_boss', 'gory_boss', 'miasto_boss', 'kosmos_boss', 'twierdza_boss']),
  m(null, 'special_proba', 'special', T('Próba Mistrza', `The Master's Trial`), T('Rektor Akademii przygotował próbę dla najzdolniejszych adeptów: 6 trudnych zadań z odblokowanych krain.', 'The Rector of the Academy has prepared a trial for the most gifted adepts: 6 hard tasks from the unlocked realms.'), T('Rozwiąż 6 trudnych zadań.', 'Solve 6 hard tasks.'), undefined, [
    story(T('Rektor Akademii', 'Rector of the Academy'), T('Tylko najlepsi podejmują Próbę Mistrza. Pokaż, ile umiesz!', `Only the best take the Master's Trial. Show what you can do!`)),
    puzzle(T('Próba Mistrza', `The Master's Trial`), T('Sześć trudnych zadań z całego świata.', 'Six hard tasks from all over the world.'), 6, undefined, 3),
  ], { xp: 300, crystals: 80, items: ['cos_spell_gwiazdy'] }, ['dolina_boss', 'wyspy_boss']),
  m(null, 'special_turniej', 'special', T('Turniej Akademii', 'Academy Tournament'), T('Doroczny turniej adeptów. Zmierz się z cieniem Władcy Chaosu.', 'The annual tournament of adepts. Face the shadow of the Lord of Chaos.'), T('Wygraj pojedynek turniejowy.', 'Win the tournament duel.'), undefined, [
    story(T('Sędzia Turnieju', 'Tournament Judge'), T('Witaj w turnieju! Twoim przeciwnikiem będzie przywołany cień dawnego wroga.', 'Welcome to the tournament! Your opponent will be the summoned shadow of an old enemy.')),
    battle('wladca_chaosu', T('Na arenie pojawia się cień Władcy Chaosu!', 'The shadow of the Lord of Chaos appears in the arena!')),
  ], { xp: 200, crystals: 60, items: ['cos_spell_plomienie'] }, ['dolina_boss', 'wyspy_boss', 'gory_boss']),
];

export const MISSION_MAP = Object.fromEntries(MISSIONS.map((x) => [x.id, x])) as Record<string, MissionDef>;

/** Misje dzienne – generowane codziennie na podstawie daty. */
export interface DailyDef { id: string; title: string; desc: string; target: number; metric: 'solved' | 'battles' | 'streak'; reward: { xp: number; crystals: number } }
export const DAILY_POOL: DailyDef[] = [
  { id: 'd_solve5', title: T('Codzienny trening', 'Daily training'), desc: T('Rozwiąż poprawnie 5 zadań.', 'Solve 5 tasks correctly.'), target: 5, metric: 'solved', reward: { xp: 40, crystals: 15 } },
  { id: 'd_solve10', title: T('Pilny adept', 'Diligent adept'), desc: T('Rozwiąż poprawnie 10 zadań.', 'Solve 10 tasks correctly.'), target: 10, metric: 'solved', reward: { xp: 70, crystals: 25 } },
  { id: 'd_battle2', title: T('Obrońca krainy', 'Defender of the realm'), desc: T('Wygraj 2 walki.', 'Win 2 battles.'), target: 2, metric: 'battles', reward: { xp: 50, crystals: 20 } },
  { id: 'd_battle1', title: T('Patrol', 'Patrol'), desc: T('Wygraj 1 walkę.', 'Win 1 battle.'), target: 1, metric: 'battles', reward: { xp: 30, crystals: 10 } },
  { id: 'd_streak3', title: T('Seria', 'Streak'), desc: T('Odpowiedz poprawnie 3 razy z rzędu.', 'Answer correctly 3 times in a row.'), target: 3, metric: 'streak', reward: { xp: 40, crystals: 15 } },
  { id: 'd_streak5', title: T('Wielka seria', 'Great streak'), desc: T('Odpowiedz poprawnie 5 razy z rzędu.', 'Answer correctly 5 times in a row.'), target: 5, metric: 'streak', reward: { xp: 60, crystals: 20 } },
];

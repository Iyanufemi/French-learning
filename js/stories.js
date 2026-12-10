// Parle — short stories that follow Ada, a geologist who has just moved to Paris.
// One story opens after every second stage. Each line: [speaker, French, English]. Speaker '' = narrator.
// Questions: [question, [options], index of correct option].
window.STORIES = [
  { id: 's1', after: 2, icon: '🤝', title: 'Le nouveau collègue', en: 'The new colleague', lines: [
    ['', "C'est lundi matin. Ada arrive au bureau.", "It's Monday morning. Ada arrives at the office."],
    ['Marc', "Bonjour ! Je m'appelle Marc. Et vous ?", 'Hello! My name is Marc. And you?'],
    ['Ada', "Bonjour, je m'appelle Ada. Je suis la nouvelle géologue.", "Hello, my name is Ada. I'm the new geologist."],
    ['Marc', "Enchanté, Ada ! Vous venez d'où ?", 'Nice to meet you, Ada! Where are you from?'],
    ['Ada', 'Je viens de Lagos, au Nigeria.', 'I come from Lagos, in Nigeria.'],
    ['Marc', 'Vous parlez très bien français !', 'You speak French very well!'],
    ['Ada', "Merci, mais je parle un peu français. J'apprends !", "Thanks, but I only speak a little French. I'm learning!"],
    ['Marc', "Bravo ! Bienvenue dans l'équipe.", 'Well done! Welcome to the team.']
  ], questions: [
    ['Where is Ada from?', ['Paris', 'Lagos', 'Lyon'], 1],
    ["What is Ada's job?", ['Engineer', 'Geologist', 'Teacher'], 1],
    ['What does Marc say at the end?', ['Goodbye', 'Welcome to the team', 'See you tomorrow'], 1]
  ]},
  { id: 's2', after: 4, icon: '👨‍👩‍👧', title: 'La photo de famille', en: 'The family photo', lines: [
    ['', "Marc regarde une photo sur le bureau d'Ada.", "Marc looks at a photo on Ada's desk."],
    ['Marc', "C'est votre famille ?", 'Is this your family?'],
    ['Ada', 'Oui ! Voici mon mari, Tunde. Il est ingénieur.', "Yes! This is my husband, Tunde. He's an engineer."],
    ['Marc', 'Et les enfants ?', 'And the children?'],
    ['Ada', "J'ai deux enfants. Mon fils a cinq ans et ma fille a huit ans.", 'I have two children. My son is five and my daughter is eight.'],
    ['Marc', 'Ils habitent ici, à Paris ?', 'Do they live here, in Paris?'],
    ['Ada', 'Non, ils habitent à Lagos avec ma mère. Ils arrivent en juin.', 'No, they live in Lagos with my mother. They arrive in June.'],
    ['Marc', "C'est une belle famille !", "It's a lovely family!"]
  ], questions: [
    ['How many children does Ada have?', ['One', 'Two', 'Three'], 1],
    ['How old is her son?', ['Five', 'Eight', 'Ten'], 0],
    ['When does the family arrive in Paris?', ['In May', 'In June', 'In January'], 1]
  ]},
  { id: 's3', after: 6, icon: '⏰', title: 'Une journée chargée', en: 'A busy day', lines: [
    ['', 'Il est sept heures. Ada se réveille. Elle est en retard !', "It's seven o'clock. Ada wakes up. She's late!"],
    ['Ada', 'Oh non ! La réunion est à huit heures et demie !', 'Oh no! The meeting is at half past eight!'],
    ['', 'Elle prend une douche et elle boit un café.', 'She takes a shower and drinks a coffee.'],
    ['', 'Elle prend le métro à huit heures.', 'She takes the metro at eight.'],
    ['Marc', 'Bonjour Ada ! Ça va ?', 'Hello Ada! How are you?'],
    ['Ada', 'Ça va, mais je suis fatiguée ! Quelle heure est-il ?', "I'm OK, but I'm tired! What time is it?"],
    ['Marc', "Il est huit heures vingt. Vous n'êtes pas en retard !", "It's twenty past eight. You're not late!"],
    ['Ada', 'Ouf !', 'Phew!']
  ], questions: [
    ['What time is the meeting?', ['8:00', '8:30', '9:00'], 1],
    ['How does Ada get to work?', ['By bus', 'By metro', 'On foot'], 1],
    ['Is Ada late for the meeting?', ['Yes, very late', 'No', 'She misses it'], 1]
  ]},
  { id: 's4', after: 8, icon: '🍅', title: 'Au marché', en: 'At the market', lines: [
    ['', 'Samedi, Ada va au marché.', 'On Saturday, Ada goes to the market.'],
    ['Vendeur', 'Bonjour madame ! Vous désirez ?', 'Hello madam! What would you like?'],
    ['Ada', "Bonjour ! Je voudrais un kilo de tomates, s'il vous plaît.", "Hello! I'd like a kilo of tomatoes, please."],
    ['Vendeur', 'Voilà. Et avec ça ?', 'Here you are. Anything else?'],
    ['Ada', 'Vous avez du riz ?', 'Do you have rice?'],
    ['Vendeur', 'Non, désolé. Le supermarché est à côté.', 'No, sorry. The supermarket is next door.'],
    ['Ada', "D'accord. C'est combien ?", 'OK. How much is it?'],
    ['Vendeur', 'Trois euros, madame.', 'Three euros, madam.'],
    ['Ada', 'Voici. Merci, bonne journée !', 'Here you are. Thanks, have a nice day!']
  ], questions: [
    ['Which day does Ada go to the market?', ['Saturday', 'Sunday', 'Monday'], 0],
    ['What does she buy at the market?', ['Rice', 'Tomatoes', 'Bread'], 1],
    ['How much does she pay?', ['Three euros', 'Ten euros', 'Thirteen euros'], 0]
  ]},
  { id: 's5', after: 10, icon: '🚆', title: 'Le voyage à Lyon', en: 'The trip to Lyon', lines: [
    ['', 'Ada doit aller à Lyon pour le travail.', 'Ada has to go to Lyon for work.'],
    ['Ada', "Un aller-retour pour Lyon, s'il vous plaît.", 'A return ticket to Lyon, please.'],
    ['Agent', 'Pour quel jour ?', 'For which day?'],
    ['Ada', 'Pour jeudi. À quelle heure part le train ?', 'For Thursday. What time does the train leave?'],
    ['Agent', 'Il part à neuf heures, quai trois.', 'It leaves at nine, from platform three.'],
    ['', "À Lyon, Ada arrive à l'hôtel.", 'In Lyon, Ada arrives at the hotel.'],
    ['Ada', "Bonsoir, j'ai une réservation pour deux nuits.", 'Good evening, I have a booking for two nights.'],
    ['Réceptionniste', 'Bienvenue ! Le petit-déjeuner est compris. Voici votre clé.', "Welcome! Breakfast is included. Here's your key."]
  ], questions: [
    ['Why is Ada going to Lyon?', ['On holiday', 'For work', 'To see family'], 1],
    ['Which platform does the train leave from?', ['One', 'Three', 'Nine'], 1],
    ['How many nights is she staying?', ['One', 'Two', 'Three'], 1]
  ]},
  { id: 's6', after: 12, icon: '🌧️', title: 'Un week-end raté', en: 'A ruined weekend', lines: [
    ['', 'Lundi, Marc demande à Ada :', 'On Monday, Marc asks Ada:'],
    ['Marc', 'Vous avez passé un bon week-end ?', 'Did you have a good weekend?'],
    ['Ada', 'Pas vraiment ! Samedi, il a plu toute la journée.', 'Not really! On Saturday it rained all day.'],
    ['Ada', "Je suis restée à la maison et j'ai regardé trois films.", 'I stayed at home and watched three films.'],
    ['Marc', 'Et dimanche ?', 'And on Sunday?'],
    ['Ada', "Dimanche, j'ai voulu aller au marché, mais j'ai oublié mes clés !", 'On Sunday I wanted to go to the market, but I forgot my keys!'],
    ['Marc', "Oh non ! Qu'est-ce que vous avez fait ?", 'Oh no! What did you do?'],
    ['Ada', "J'ai appelé ma voisine. Elle a un double des clés. Nous avons mangé ensemble.", 'I called my neighbour. She has a spare key. We ate together.'],
    ['Marc', "Finalement, c'est un bon week-end !", 'So in the end, it was a good weekend!']
  ], questions: [
    ['What was the weather like on Saturday?', ['Sunny', 'Rainy', 'Snowy'], 1],
    ['How many films did Ada watch?', ['Two', 'Three', 'Four'], 1],
    ['Who helped Ada on Sunday?', ['Marc', 'Her neighbour', 'Her mother'], 1]
  ]},
  { id: 's7', after: 14, icon: '🛢️', title: 'Le grand projet', en: 'The big project', lines: [
    ['', "Le chef présente un nouveau projet à l'équipe.", 'The boss presents a new project to the team.'],
    ['Chef', "L'année prochaine, nous allons explorer un nouveau champ en mer.", 'Next year, we are going to explore a new offshore field.'],
    ['Marc', "À mon avis, c'est une bonne idée. Mais c'est très cher.", "In my opinion, it's a good idea. But it's very expensive."],
    ['Chef', "Ada, qu'est-ce que vous en pensez ?", 'Ada, what do you think?'],
    ['Ada', "Je suis d'accord avec Marc. Mais je pense que les données sismiques sont très bonnes.", 'I agree with Marc. But I think the seismic data is very good.'],
    ['Chef', "Vous avez raison. Ada, vous allez diriger l'étude.", "You're right. Ada, you're going to lead the study."],
    ['Ada', 'Moi ? Merci ! Je vais commencer demain.', "Me? Thank you! I'll start tomorrow."]
  ], questions: [
    ['Where is the new field?', ['On land', 'At sea', 'In Lyon'], 1],
    ['What does Marc think of the project?', ["It's boring", "It's very expensive", "It's easy"], 1],
    ['Who is going to lead the study?', ['Marc', 'The boss', 'Ada'], 2]
  ]},
  { id: 's8', after: 16, icon: '📞', title: 'Un coup de fil important', en: 'An important phone call', lines: [
    ['', 'Ada est malade. Elle appelle le médecin.', 'Ada is ill. She calls the doctor.'],
    ['Secrétaire', 'Allô, cabinet du docteur Martin, bonjour.', "Hello, Dr Martin's surgery, good morning."],
    ['Ada', "Bonjour, je voudrais prendre rendez-vous. J'ai de la fièvre et j'ai mal à la tête.", "Hello, I'd like to make an appointment. I have a fever and a headache."],
    ['Secrétaire', 'Depuis quand ?', 'Since when?'],
    ['Ada', 'Depuis hier soir.', 'Since last night.'],
    ['Secrétaire', 'Le docteur est disponible cet après-midi, à quinze heures. Ça vous va ?', 'The doctor is free this afternoon at 3 pm. Is that OK for you?'],
    ['Ada', 'Oui, parfait. Merci beaucoup !', 'Yes, perfect. Thank you very much!'],
    ['', "Ensuite, Ada envoie un message à Marc : « Je suis malade aujourd'hui. Je vais travailler à la maison demain. »", 'Then Ada sends Marc a message: “I\'m ill today. I\'m going to work from home tomorrow.”']
  ], questions: [
    ["What's wrong with Ada?", ['A stomach ache', 'A fever and a headache', 'A broken phone'], 1],
    ['When is the appointment?', ['3 pm', '10 am', '5 pm'], 0],
    ['What will Ada do tomorrow?', ['Go to the office', 'Work from home', 'Travel to Lyon'], 1]
  ]},
  { id: 's11', after: 18, icon: '🕯️', title: 'La panne', en: 'The power cut', lines: [
    ['', "C'était un soir d'hiver. Il faisait froid et il pleuvait.", 'It was a winter evening. It was cold and it was raining.'],
    ['', "Ada lisait un livre quand, soudain, la lumière s'est éteinte.", 'Ada was reading a book when suddenly the lights went out.'],
    ['Ada', 'Oh non ! Je ne vois rien !', "Oh no! I can't see anything!"],
    ['', 'Elle a cherché son téléphone, mais la batterie était vide.', 'She looked for her phone, but the battery was dead.'],
    ['', "Puis quelqu'un a frappé à la porte.", 'Then someone knocked at the door.'],
    ['Voisine', "C'est moi, Madame Dupont ! J'ai des bougies !", "It's me, Madame Dupont! I have candles!"],
    ['', 'Elles ont allumé les bougies et elles ont bu un thé ensemble.', 'They lit the candles and drank a tea together.'],
    ['Ada', "Finalement, c'était une très bonne soirée !", 'In the end, it was a very good evening!']
  ], questions: [
    ['What was the weather like?', ['Hot and sunny', 'Cold and rainy', 'Snowy'], 1],
    ['What was Ada doing when the lights went out?', ['Cooking', 'Reading a book', 'Sleeping'], 1],
    ['What did the neighbour bring?', ['Candles', 'A torch', 'Food'], 0]
  ]},
  { id: 's9', after: 20, icon: '🤔', title: 'La décision', en: 'The decision', lines: [
    ['', 'Ada reçoit une offre de travail au Canada.', 'Ada receives a job offer in Canada.'],
    ['Ada', "Si j'acceptais, nous devrions déménager.", 'If I accepted, we would have to move.'],
    ['Tunde', 'Ce serait une belle aventure pour les enfants.', 'It would be a great adventure for the children.'],
    ['Ada', 'Oui, mais ma mère serait seule à Lagos.', 'Yes, but my mother would be alone in Lagos.'],
    ['Tunde', 'Elle pourrait venir avec nous !', 'She could come with us!'],
    ['Ada', "Tu crois qu'elle aimerait l'hiver canadien ?", 'Do you think she would like the Canadian winter?'],
    ['Tunde', "Elle détesterait le froid, c'est sûr !", "She would hate the cold, that's for sure!"],
    ['', 'Ils rient. Ada va réfléchir encore une semaine.', 'They laugh. Ada is going to think about it for another week.']
  ], questions: [
    ['Where is the job offer?', ['Canada', 'France', 'Nigeria'], 0],
    ['Who would be alone in Lagos?', ['Tunde', "Ada's mother", 'Marc'], 1],
    ['What would the mother hate?', ['The food', 'The cold', 'The plane'], 1]
  ]},
  { id: 's12', after: 22, icon: '🍁', title: 'Le collègue de Montréal', en: 'The colleague from Montreal', lines: [
    ['', "Lundi, un collègue qui vient de Montréal arrive dans l'équipe.", 'On Monday, a colleague who comes from Montreal joins the team.'],
    ['Marc', "Ada, je te présente Julien, le géophysicien dont je t'ai parlé.", 'Ada, this is Julien, the geophysicist I told you about.'],
    ['Julien', "Enchanté ! C'est toi qui travailles sur le champ en mer ?", 'Nice to meet you! Are you the one working on the offshore field?'],
    ['Ada', "Oui, c'est le projet que je dirige depuis trois mois.", "Yes, it's the project I've been leading for three months."],
    ['Julien', "Les données que j'ai vues sont impressionnantes.", "The data I've seen is impressive."],
    ['Ada', 'Merci ! Le bureau où nous travaillons est au troisième étage. Viens, je te montre.', "Thanks! The office where we work is on the third floor. Come, I'll show you."],
    ['Julien', "Au Québec, on dit « bienvenue » quand quelqu'un dit merci !", 'In Quebec, we say “bienvenue” when someone says thank you!'],
    ['Ada', "C'est ce que j'aime avec le français : il y a toujours quelque chose à apprendre.", "That's what I love about French: there's always something to learn."]
  ], questions: [
    ['Where does Julien come from?', ['Paris', 'Montreal', 'Lagos'], 1],
    ["What is Julien's job?", ['Geophysicist', 'Engineer', 'Doctor'], 0],
    ['Which floor is the office on?', ['The first', 'The third', 'The fifth'], 1]
  ]},
  { id: 's10', after: 24, icon: '📊', title: 'La présentation', en: 'The presentation', lines: [
    ['', "Aujourd'hui, Ada présente son étude à la direction.", 'Today, Ada presents her study to management.'],
    ['Ada', 'Selon nos données, le nouveau champ est très prometteur.', 'According to our data, the new field is very promising.'],
    ['Directrice', 'Quels sont les risques ?', 'What are the risks?'],
    ['Ada', "D'une part, le forage serait coûteux. D'autre part, le réservoir est de très bonne qualité.", 'On the one hand, drilling would be expensive. On the other hand, the reservoir is of very good quality.'],
    ['Directrice', 'Il faut que nous soyons prudents. Combien de temps faudrait-il ?', 'We need to be careful. How long would it take?'],
    ['Ada', 'Environ deux ans avant le premier pétrole.', 'About two years before first oil.'],
    ['Directrice', "Très bien. C'est la présentation la plus claire que j'aie vue cette année.", "Very good. It's the clearest presentation I've seen this year."],
    ['', 'Après la réunion, Marc lui dit : « Bravo, Ada ! Tu parles comme une vraie Parisienne ! »', 'After the meeting, Marc tells her: “Well done, Ada! You talk like a real Parisian!”']
  ], questions: [
    ['Who does Ada present to?', ['Her family', 'Management', 'Students'], 1],
    ['How long before first oil?', ['About two years', 'Two months', 'Ten years'], 0],
    ['What does Marc say?', ['She talks like a real Parisian', 'She should go home', 'The data is wrong'], 0]
  ]}
];

window.Stories = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = () => ((Store.data.path ||= { res: {} }).stories ||= {});
  const open = st => window.Path && Path.passed(st.after);
  const PITCH = { '': 1, Ada: 1.15, Marc: 0.85, Chef: 0.8, Tunde: 0.8, Directrice: 1.05, Voisine: 1.25, Julien: 0.95, Vendeur: 0.9, Agent: 1, 'Réceptionniste': 1.1, 'Secrétaire': 1.2 };

  function play(id, box, exit) {
    const st = STORIES.find(x => x.id === id);
    let shown = 0, q = -1, right = 0;
    const say = l => Speech.speak(l[1], { rate: +Store.data.settings.rate || 0.85, voice: Store.data.settings.voice, pitch: PITCH[l[0]] || 1 }).catch(() => {});
    const draw = () => {
      const lines = st.lines.slice(0, shown + 1);
      box.innerHTML = `<div class="lhead"><button class="link back" id="sQuit">✕</button><div class="bar lbar"><i style="width:${Math.round((shown + 1 + Math.max(0, q)) / (st.lines.length + st.questions.length) * 100)}%"></i></div></div>
        <div class="story"><div class="sicon">${Icon.book({ size: 30 })}</div><h3>${esc(st.title)}</h3>
        ${lines.map((l, k) => `<p class="sline ${l[0] ? 'said' : 'narr'}" data-k="${k}">${l[0] ? `<b>${esc(l[0])}</b>` : ''}<span>${esc(l[1])}</span><small class="sen" hidden>${esc(l[2])}</small><button class="link say1" data-s="${k}" aria-label="Hear">🔊</button></p>`).join('')}
        <p class="sub">Tap a line to see the English.</p></div><div class="lfoot" id="sFoot"></div>`;
      document.getElementById('sQuit').onclick = () => { Speech.stop && Speech.stop(); exit(); };
      box.querySelectorAll('.sline').forEach(p => p.onclick = e => { if (e.target.closest('.say1')) return; const en = p.querySelector('.sen'); en.hidden = !en.hidden; });
      box.querySelectorAll('.say1').forEach(b => b.onclick = () => say(st.lines[b.dataset.s]));
      const f = document.getElementById('sFoot');
      if (shown < st.lines.length - 1) { f.innerHTML = '<button class="btn big" id="sNext">Continue</button>'; document.getElementById('sNext').onclick = () => { shown++; draw(); say(st.lines[shown]); }; }
      else { f.innerHTML = '<button class="btn big" id="sNext">Questions →</button>'; document.getElementById('sNext').onclick = () => { q = 0; ask(); }; }
      const last = box.querySelector('.sline:last-of-type'); if (last) last.scrollIntoView({ block: 'nearest' });
    };
    const ask = () => {
      if (q >= st.questions.length) return done();
      const [qq, opts, a] = st.questions[q];
      box.innerHTML = `<div class="lhead"><button class="link back" id="sQuit">✕</button><div class="bar lbar"><i style="width:${Math.round((st.lines.length + q) / (st.lines.length + st.questions.length) * 100)}%"></i></div></div>
        <div class="story"><div class="sicon">${Icon.ada(70, "calm")}</div><p class="tq">${esc(qq)}</p><div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div></div><div class="lfoot" id="sFoot"></div>`;
      document.getElementById('sQuit').onclick = () => exit();
      box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const ok = +b.dataset.k === a; if (ok) { right++; Game.right(); } else Game.wrong();
        box.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        document.getElementById('sFoot').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct !' : 'Not quite.'}</b><button class="btn big" id="sNext">Continue</button></div>`;
        document.getElementById('sNext').onclick = () => { q++; ask(); };
      });
    };
    const done = () => {
      const first = !read()[id]; read()[id] = Math.max(read()[id] || 0, right); Store.save();
      Game.add(first ? 15 : 5, 'story'); Game.sound.done(); Game.confetti();
      box.innerHTML = `<div class="done"><div class="big">📖</div><h3>Story finished!</h3><p>${right} of ${st.questions.length} questions right · +${first ? 15 : 5} XP</p><button class="btn big" id="sDone">Continue</button></div>`;
      document.getElementById('sDone').onclick = () => exit();
    };
    draw(); say(st.lines[0]);
  }

  return { play, isOpen: open, isRead: id => !!read()[id], anyOpen: () => STORIES.some(open) };
})();

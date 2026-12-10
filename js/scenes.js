// Parle — conversation scenes. Used by the scripted offline bot (no Claude key / no internet),
// and as role-play settings for the Claude chat.
// Each step: the bot's line (French + English), an example answer (hint) and keywords that count as a sensible reply.
// Keywords are compared without accents or apostrophes ("d'accord" → "daccord", "c'est" → "cest").
window.SCENES = [
  // ---------- Level 1 ----------
  { id: 'cafe', level: 1, title: 'Au café', en: 'Order a drink at a café', role: 'a friendly waiter in a Paris café', steps: [
    { bot: 'Bonjour ! Bienvenue au café. Vous désirez ?', en: 'Hello! Welcome to the café. What would you like?', hint: "Je voudrais un café, s'il vous plaît.", keys: ['voudrais', 'veux', 'prends', 'cafe', 'the', 'eau', 'jus', 'croissant', 'chocolat'] },
    { bot: 'Très bien. Sur place ou à emporter ?', en: 'Very good. To have here or to take away?', hint: "Sur place, s'il vous plaît.", keys: ['place', 'emporter', 'ici'] },
    { bot: 'Avec du sucre ?', en: 'With sugar?', hint: 'Non, sans sucre, merci.', keys: ['oui', 'non', 'sucre', 'sans'] },
    { bot: 'Autre chose ?', en: 'Anything else?', hint: "Non, c'est tout, merci.", keys: ['non', 'oui', 'tout', 'croissant', 'aussi', 'merci', 'voudrais'] },
    { bot: 'Ça fait trois euros cinquante.', en: "That's three euros fifty.", hint: 'Voici ma carte.', keys: ['voici', 'carte', 'euros', 'payer', 'tenez', 'merci'] }
  ], end: ['Merci, bonne journée !', 'Thank you, have a nice day!'] },
  { id: 'meet', level: 1, title: 'Première rencontre', en: 'Meet someone new', role: 'a friendly French person meeting the student for the first time', steps: [
    { bot: "Bonjour ! Je m'appelle Camille. Et vous, comment vous appelez-vous ?", en: "Hello! I'm Camille. And you, what's your name?", hint: "Je m'appelle … (your name).", keys: ['appelle', 'suis', 'nom'] },
    { bot: "Enchantée ! Vous venez d'où ?", en: 'Nice to meet you! Where are you from?', hint: 'Je viens du Nigeria.', keys: ['viens', 'nigeria', 'lagos', 'suis', 'habite', 'abuja'] },
    { bot: 'Super ! Et vous habitez où maintenant ?', en: 'Great! And where do you live now?', hint: "J'habite à Paris.", keys: ['habite', 'vis', 'paris', 'lagos', 'france', 'nigeria'] },
    { bot: "Qu'est-ce que vous faites dans la vie ?", en: 'What do you do for a living?', hint: 'Je suis géologue.', keys: ['suis', 'travaille', 'geologue', 'ingenieur', 'etudiant', 'etudiante'] },
    { bot: 'Vous avez des enfants ?', en: 'Do you have children?', hint: "Oui, j'ai deux enfants.", keys: ['oui', 'non', 'enfants', 'enfant', 'ai', 'pas'] }
  ], end: ["C'était un plaisir. À bientôt !", 'It was a pleasure. See you soon!'] },
  { id: 'street', level: 1, title: 'Dans la rue', en: 'Help a lost tourist', role: 'a lost tourist asking the student for directions', steps: [
    { bot: "Excusez-moi, je cherche la gare. C'est loin ?", en: "Excuse me, I'm looking for the station. Is it far?", hint: "Non, c'est à cinq minutes à pied.", keys: ['loin', 'minutes', 'pied', 'non', 'oui', 'pres'] },
    { bot: 'Je vais tout droit ?', en: 'Do I go straight on?', hint: 'Oui, allez tout droit, puis tournez à gauche.', keys: ['droit', 'gauche', 'droite', 'oui', 'non', 'tournez', 'allez'] },
    { bot: 'Il y a une pharmacie près de la gare ?', en: 'Is there a pharmacy near the station?', hint: 'Oui, en face de la gare.', keys: ['oui', 'non', 'face', 'cote', 'pharmacie', 'sais'] },
    { bot: "Et quelle heure est-il, s'il vous plaît ?", en: 'And what time is it, please?', hint: 'Il est trois heures.', keys: ['heure', 'heures', 'midi', 'minuit', 'est'] },
    { bot: 'Merci beaucoup !', en: 'Thank you very much!', hint: 'De rien. Bonne journée !', keys: ['rien', 'bonne', 'plaisir', 'journee', 'revoir', 'prie'] }
  ], end: ['Au revoir !', 'Goodbye!'] },

  // ---------- Level 2 ----------
  { id: 'office', level: 2, title: 'Au bureau', en: 'Monday morning chat with a colleague', role: 'a friendly colleague at the office on Monday morning (uses "tu")', steps: [
    { bot: 'Salut ! Tu as passé un bon week-end ?', en: 'Hi! Did you have a good weekend?', hint: "Oui, j'ai passé un très bon week-end.", keys: ['oui', 'non', 'passe', 'bon', 'bien', 'super'] },
    { bot: "Qu'est-ce que tu as fait ?", en: 'What did you do?', hint: "J'ai regardé un film et j'ai bien dormi.", keys: ['regarde', 'visite', 'mange', 'dormi', 'alle', 'allee', 'fait', 'joue', 'lu', 'travaille', 'cuisine'] },
    { bot: 'Tu es prêt pour la réunion de dix heures ?', en: 'Are you ready for the ten o’clock meeting?', hint: 'Oui, je suis prêt.', keys: ['oui', 'non', 'pret', 'prete', 'pas'] },
    { bot: "Tu peux m'envoyer le rapport avant midi ?", en: 'Can you send me the report before noon?', hint: "Oui, je vais t'envoyer le rapport.", keys: ['oui', 'vais', 'envoyer', 'envoie', 'rapport', 'daccord', 'sur', 'non'] },
    { bot: "Qu'est-ce que tu vas faire ce soir ?", en: 'What are you going to do this evening?', hint: 'Je vais rentrer à la maison et cuisiner.', keys: ['vais', 'rentrer', 'sortir', 'manger', 'regarder', 'dormir', 'travailler', 'cuisiner'] }
  ], end: ["Bon, à tout à l'heure !", 'Right, see you later!'] },
  { id: 'hotel', level: 2, title: "À l'hôtel", en: 'Check in at a hotel', role: 'a hotel receptionist checking the student in', steps: [
    { bot: "Bonsoir, bienvenue à l'hôtel. Vous avez une réservation ?", en: 'Good evening, welcome to the hotel. Do you have a booking?', hint: "Oui, j'ai une réservation au nom de …", keys: ['oui', 'non', 'reservation', 'nom'] },
    { bot: 'Pour combien de nuits ?', en: 'For how many nights?', hint: 'Pour trois nuits.', keys: ['nuits', 'nuit', 'deux', 'trois', 'quatre', 'cinq', 'une', 'semaine'] },
    { bot: 'Le petit-déjeuner est à sept heures. Vous le prenez ?', en: 'Breakfast is at seven. Will you have it?', hint: 'Oui, je le prends.', keys: ['oui', 'non', 'prends', 'merci'] },
    { bot: "Comment avez-vous voyagé aujourd'hui ?", en: 'How did you travel today?', hint: "J'ai pris le train.", keys: ['pris', 'avion', 'train', 'voiture', 'bus', 'venu', 'venue', 'taxi'] },
    { bot: 'Avez-vous une question ?', en: 'Do you have a question?', hint: "Où est l'ascenseur ?", keys: ['ou', 'wifi', 'ascenseur', 'heure', 'non', 'oui', 'merci', 'question'] }
  ], end: ['Voici votre clé. Bonne soirée !', 'Here is your key. Have a good evening!'] },
  { id: 'weekend', level: 2, title: 'Le week-end', en: 'Talk about last and next weekend', role: 'a neighbour chatting about weekends', steps: [
    { bot: "Qu'est-ce que vous allez faire ce week-end ?", en: 'What are you going to do this weekend?', hint: 'Je vais rendre visite à ma famille.', keys: ['vais', 'allons', 'va', 'visite', 'voir', 'faire', 'sortir', 'rester'] },
    { bot: 'Avec qui ?', en: 'With whom?', hint: 'Avec ma femme et mes enfants.', keys: ['avec', 'ami', 'amis', 'famille', 'femme', 'mari', 'enfants', 'seul', 'seule', 'collegues'] },
    { bot: 'Il va faire beau, vous pensez ?', en: "It's going to be nice weather, do you think?", hint: 'Oui, il va faire beau.', keys: ['oui', 'non', 'beau', 'pleuvoir', 'pense', 'chaud', 'froid', 'sais'] },
    { bot: "Et hier, qu'est-ce que vous avez mangé ?", en: 'And yesterday, what did you eat?', hint: "J'ai mangé du riz et du poulet.", keys: ['mange', 'riz', 'poulet', 'poisson', 'pizza', 'pates', 'salade'] },
    { bot: 'Vous aimez cuisiner ?', en: 'Do you like cooking?', hint: "Oui, j'adore cuisiner.", keys: ['oui', 'non', 'aime', 'adore', 'cuisiner', 'pas', 'deteste'] }
  ], end: ['Bon week-end alors !', 'Have a good weekend then!'] },

  // ---------- Level 3 ----------
  { id: 'interview', level: 3, title: "Entretien d'embauche", en: 'A job interview', role: 'an interviewer at an energy company interviewing the student for a geoscience job', steps: [
    { bot: 'Bonjour, asseyez-vous. Pouvez-vous vous présenter ?', en: 'Hello, have a seat. Can you introduce yourself?', hint: "Je m'appelle …, je suis géologue et je viens du Nigeria.", keys: ['appelle', 'suis', 'viens', 'geologue', 'travaille', 'ans'] },
    { bot: 'Pourquoi voulez-vous travailler chez nous ?', en: 'Why do you want to work for us?', hint: 'Parce que votre entreprise est très innovante.', keys: ['parce', 'car', 'entreprise', 'interessant', 'interessante', 'aime', 'veux'] },
    { bot: 'Quelle est votre plus grande qualité ?', en: 'What is your greatest strength?', hint: 'Je suis sérieux et je travaille bien en équipe.', keys: ['suis', 'serieux', 'serieuse', 'equipe', 'organise', 'organisee', 'patient', 'patiente', 'curieux', 'curieuse'] },
    { bot: "Parlez-moi d'un projet que vous avez fait.", en: "Tell me about a project you've done.", hint: "J'ai analysé des données sismiques pour un champ en mer.", keys: ['projet', 'analyse', 'travaille', 'fait', 'donnees', 'champ', 'etude', 'equipe'] },
    { bot: 'Avez-vous des questions pour nous ?', en: 'Do you have any questions for us?', hint: 'Oui, quand est-ce que le poste commence ?', keys: ['oui', 'non', 'quand', 'poste', 'salaire', 'equipe', 'question', 'formation'] }
  ], end: ['Merci, nous vous rappellerons la semaine prochaine.', "Thank you, we'll call you back next week."] },
  { id: 'doctor', level: 3, title: 'Chez le médecin', en: 'At the doctor', role: 'a doctor seeing the student for a minor illness', steps: [
    { bot: "Bonjour. Qu'est-ce qui ne va pas ?", en: "Hello. What's wrong?", hint: "J'ai mal à la tête et j'ai de la fièvre.", keys: ['mal', 'fievre', 'malade', 'tete', 'ventre', 'gorge', 'tousse', 'fatigue', 'fatiguee'] },
    { bot: 'Depuis quand ?', en: 'Since when?', hint: 'Depuis deux jours.', keys: ['depuis', 'jours', 'hier', 'semaine', 'matin', 'jour'] },
    { bot: 'Vous avez des allergies ?', en: 'Do you have any allergies?', hint: "Non, je n'ai pas d'allergies.", keys: ['non', 'oui', 'allergique', 'allergies', 'pas'] },
    { bot: 'Vous prenez des médicaments ?', en: 'Are you taking any medicine?', hint: 'Oui, je prends du paracétamol.', keys: ['oui', 'non', 'prends', 'medicaments', 'paracetamol', 'rien'] },
    { bot: "Reposez-vous et buvez beaucoup d'eau. D'accord ?", en: 'Rest and drink plenty of water. OK?', hint: "D'accord, merci docteur.", keys: ['daccord', 'merci', 'oui', 'docteur', 'bien', 'compris'] }
  ], end: ['Bon rétablissement !', 'Get well soon!'] },
  { id: 'phone', level: 3, title: 'Au téléphone', en: 'Book an appointment by phone', role: "a receptionist answering the phone at Dr Martin's office", steps: [
    { bot: 'Allô, cabinet Martin, bonjour !', en: "Hello, Dr Martin's office, good morning!", hint: 'Bonjour, je voudrais prendre rendez-vous.', keys: ['voudrais', 'rendez', 'parler', 'bonjour', 'appelle'] },
    { bot: "C'est de la part de qui ?", en: 'Who is calling?', hint: "C'est … (your name).", keys: ['cest', 'suis', 'appelle', 'part', 'ici', 'nom'] },
    { bot: 'Quel jour vous convient ?', en: 'Which day suits you?', hint: 'Mardi, si possible.', keys: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'demain', 'semaine'] },
    { bot: "Le matin ou l'après-midi ?", en: 'Morning or afternoon?', hint: 'Le matin, vers dix heures.', keys: ['matin', 'apres', 'midi', 'heures', 'soir'] },
    { bot: 'Pouvez-vous me donner votre numéro de téléphone ?', en: 'Can you give me your phone number?', hint: "Oui, c'est le zéro six, douze, trente-quatre…", keys: ['oui', 'numero', 'zero', 'cest', 'six', 'sept', 'voici'] }
  ], end: ["Parfait, c'est noté. Au revoir !", "Perfect, that's noted. Goodbye!"] },

  // ---------- Level 4 ----------
  { id: 'meeting', level: 4, title: 'Réunion de projet', en: 'A project meeting', role: 'the project manager running a meeting about a new offshore field, asking the student (the geologist) for their view', steps: [
    { bot: 'Bonjour à tous. Pouvez-vous nous présenter les premiers résultats ?', en: 'Hello everyone. Can you present the first results to us?', hint: 'Selon les données, le champ est très prometteur.', keys: ['donnees', 'resultats', 'selon', 'champ', 'prometteur', 'presenter', 'apres'] },
    { bot: 'Intéressant. Quels sont les principaux risques, à votre avis ?', en: 'Interesting. What are the main risks, in your opinion?', hint: "D'une part, le forage serait coûteux ; d'autre part, la météo peut poser problème.", keys: ['risque', 'risques', 'forage', 'couteux', 'cher', 'meteo', 'part', 'probleme', 'avis'] },
    { bot: 'Je ne suis pas sûr que nous ayons le budget. Que proposez-vous ?', en: "I'm not sure we have the budget. What do you propose?", hint: 'Je propose de commencer par une étude plus petite.', keys: ['propose', 'commencer', 'etude', 'pourrait', 'pourrions', 'faudrait', 'reduire', 'budget'] },
    { bot: 'Combien de temps faudrait-il pour cette étude ?', en: 'How long would this study take?', hint: 'Il faudrait environ trois mois.', keys: ['mois', 'semaines', 'faudrait', 'environ', 'ans', 'an', 'temps'] },
    { bot: 'Très bien. Pouvez-vous résumer les prochaines étapes ?', en: 'Very good. Can you sum up the next steps?', hint: "Pour résumer, nous allons faire l'étude, puis présenter un budget.", keys: ['resumer', 'resume', 'allons', 'ensuite', 'puis', 'etape', 'etapes', 'budget'] }
  ], end: ['Merci, excellente présentation. Je vous enverrai le compte rendu.', "Thanks, excellent presentation. I'll send you the minutes."] },
  { id: 'souvenir', level: 4, title: "Un souvenir d'enfance", en: 'Share a childhood memory', role: "a curious friend asking the student about their childhood in Nigeria", steps: [
    { bot: "Où est-ce que tu habitais quand tu étais petit ?", en: 'Where did you live when you were little?', hint: "J'habitais à Lagos avec ma famille.", keys: ['habitais', 'vivais', 'lagos', 'etais', 'nigeria', 'abuja', 'village'] },
    { bot: "Et qu'est-ce que tu faisais le week-end ?", en: 'And what did you do at the weekend?', hint: 'Je jouais au football avec mes amis.', keys: ['jouais', 'allais', 'regardais', 'faisais', 'aidais', 'lisais', 'mangeais'] },
    { bot: 'Tu te souviens d’un jour spécial ?', en: 'Do you remember a special day?', hint: "Oui, un jour, mon père m'a emmené à la plage.", keys: ['jour', 'oui', 'souviens', 'emmene', 'suis', 'avons', 'est', 'allee', 'alle'] },
    { bot: "Ah oui ? Et qu'est-ce qui s'est passé ?", en: 'Oh really? And what happened?', hint: "Il faisait très beau et nous avons mangé du poisson.", keys: ['faisait', 'avons', 'ai', 'etait', 'mange', 'nage', 'joue', 'passe', 'vu'] },
    { bot: "C'est un beau souvenir ! Ta vie a beaucoup changé depuis ?", en: "That's a lovely memory! Has your life changed a lot since?", hint: "Oui, maintenant je travaille et j'habite en France.", keys: ['oui', 'non', 'maintenant', 'change', 'travaille', 'habite', 'beaucoup'] }
  ], end: ['Merci de m’avoir raconté ça. C’était passionnant !', 'Thanks for telling me that. It was fascinating!'] },
  { id: 'complaint', level: 4, title: 'Une réclamation', en: 'Make a complaint about a delayed flight', role: 'an airline customer-service agent on the phone, polite but busy', steps: [
    { bot: 'Service clients, bonjour. Que puis-je faire pour vous ?', en: 'Customer service, hello. What can I do for you?', hint: 'Bonjour, je voudrais faire une réclamation. Mon vol a été annulé.', keys: ['reclamation', 'vol', 'annule', 'retard', 'voudrais', 'probleme', 'plainte'] },
    { bot: 'Je suis désolé. Quel était le numéro de votre vol ?', en: "I'm sorry. What was your flight number?", hint: "C'était le vol AF 149, de Lagos à Paris.", keys: ['vol', 'cetait', 'numero', 'lagos', 'paris', 'af'] },
    { bot: 'Je vois. Qu’est-ce que vous aimeriez comme solution ?', en: 'I see. What would you like as a solution?', hint: "J'aimerais être remboursé, ou partir demain matin.", keys: ['aimerais', 'voudrais', 'rembourse', 'remboursement', 'partir', 'demain', 'autre'] },
    { bot: 'Je peux vous proposer un vol demain à 9 heures. Cela vous convient ?', en: 'I can offer you a flight tomorrow at 9. Does that suit you?', hint: "Oui, cela me convient, à condition d'avoir un hôtel ce soir.", keys: ['oui', 'non', 'convient', 'condition', 'hotel', 'daccord', 'parfait'] },
    { bot: 'C’est possible. Avez-vous une autre question ?', en: "That's possible. Do you have another question?", hint: 'Non, merci beaucoup pour votre aide.', keys: ['non', 'oui', 'merci', 'aide', 'question', 'bagages', 'valise'] }
  ], end: ['Je vous envoie la confirmation par e-mail. Bonne soirée !', "I'm sending you the confirmation by email. Have a good evening!"] }
];

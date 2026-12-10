// Parle — the learning path: 16 stages, 15 phrases each.
// Each phrase is [English, French]. Several accepted French answers are separated by "|"; the first is the one spoken and shown.
// Chat levels unlock after the stages listed in CHAT_UNLOCKS.
// To add or change content, edit this file only.
window.STAGES = [
  { id: 1, title: 'Bonjour', tip: "Use « vous » with strangers and at work, « tu » with friends and family. Say « Bonjour » during the day and « Bonsoir » in the evening.", en: 'Greetings and politeness', level: 'A1', phrases: [
    ['Hello', 'Bonjour'], ['Good evening', 'Bonsoir'], ['Hi', 'Salut'], ['Goodbye', 'Au revoir'],
    ['See you soon', 'À bientôt'], ['Please', "S'il vous plaît|S'il te plaît"], ['Thank you very much', 'Merci beaucoup'],
    ["You're welcome", 'De rien|Je vous en prie'], ['Excuse me', 'Excusez-moi|Excuse-moi'], ['Sorry', 'Pardon|Désolé|Désolée'],
    ['How are you?', 'Comment allez-vous ?|Comment vas-tu ?|Ça va ?'], ["I'm fine, thank you", 'Je vais bien, merci|Ça va bien, merci'],
    ['And you?', 'Et vous ?|Et toi ?'], ['Yes, of course', 'Oui, bien sûr'], ['Have a nice day', 'Bonne journée']
  ]},
  { id: 2, title: 'Moi', tip: "« Je m'appelle » literally means “I call myself”. Many jobs and nationalities change for women: nigérian → nigériane, enchanté → enchantée.", en: 'Introducing yourself', level: 'A1', phrases: [
    ['My name is Ada', "Je m'appelle Ada"], ['What is your name?', "Comment vous appelez-vous ?|Comment tu t'appelles ?"],
    ['I am Nigerian', 'Je suis nigérian|Je suis nigériane'], ['I live in Paris', "J'habite à Paris"],
    ['Where are you from?', "D'où venez-vous ?|Vous venez d'où ?|Tu viens d'où ?"], ['I come from Lagos', 'Je viens de Lagos'],
    ['I speak English', 'Je parle anglais'], ['I speak a little French', 'Je parle un peu français|Je parle un peu le français'],
    ['I am learning French', "J'apprends le français"], ['Nice to meet you', 'Enchanté|Enchantée'],
    ['I am a geologist', 'Je suis géologue'], ['I am thirty years old', "J'ai trente ans"],
    ['Do you speak English?', 'Parlez-vous anglais ?|Vous parlez anglais ?|Tu parles anglais ?'],
    ["I don't understand", 'Je ne comprends pas'], ['Can you repeat, please?', "Pouvez-vous répéter, s'il vous plaît ?|Vous pouvez répéter, s'il vous plaît ?"]
  ]},
  { id: 3, title: 'Les nombres', tip: "French counts in twenties after 60: 70 = « soixante-dix » (60 + 10), 80 = « quatre-vingts » (4 × 20), 90 = « quatre-vingt-dix » (4 × 20 + 10).", en: 'Numbers and prices', level: 'A1', phrases: [
    ['One, two, three', 'Un, deux, trois'], ['Four, five, six', 'Quatre, cinq, six'], ['Seven, eight, nine, ten', 'Sept, huit, neuf, dix'],
    ['Eleven, twelve', 'Onze, douze'], ['Fifteen', 'Quinze'], ['Twenty', 'Vingt'], ['Thirty', 'Trente'], ['Fifty', 'Cinquante'],
    ['Seventy', 'Soixante-dix'], ['Eighty', 'Quatre-vingts'], ['Ninety', 'Quatre-vingt-dix'], ['One hundred', 'Cent'],
    ['How much is it?', "C'est combien ?|Combien ça coûte ?"], ["It's ten euros", "C'est dix euros|Ça fait dix euros"],
    ['What is your phone number?', 'Quel est votre numéro de téléphone ?|Quel est ton numéro de téléphone ?']
  ]},
  { id: 4, title: 'Ma famille', tip: "“My” matches the thing you own, not you: « mon fils », « ma fille », « mes enfants ». Before a vowel, « ma » becomes « mon »: « mon amie ».", en: 'Family and people', level: 'A1', phrases: [
    ['I am married', 'Je suis marié|Je suis mariée'], ['I have two children', "J'ai deux enfants"],
    ['My wife is called Ada', "Ma femme s'appelle Ada"], ['My husband is an engineer', 'Mon mari est ingénieur'],
    ['My mother and my father', 'Ma mère et mon père'], ['I have a brother and a sister', "J'ai un frère et une sœur"],
    ['My son is five years old', 'Mon fils a cinq ans'], ['My daughter goes to school', "Ma fille va à l'école"],
    ['Do you have children?', 'Avez-vous des enfants ?|Vous avez des enfants ?|Tu as des enfants ?'],
    ['My family lives in Nigeria', 'Ma famille habite au Nigeria|Ma famille vit au Nigeria'],
    ['This is my friend', "C'est mon ami|C'est mon amie"], ['He is tall', 'Il est grand'], ['She is very kind', 'Elle est très gentille'],
    ['We are a big family', 'Nous sommes une grande famille'], ['I love my family', "J'aime ma famille"]
  ]},
  { id: 5, title: 'Tous les jours', tip: "Some verbs take « me » because you do them to yourself: « je me réveille », « je me couche », « je me repose ».", en: 'Your daily routine', level: 'A1', phrases: [
    ['I wake up at six o’clock', 'Je me réveille à six heures'], ['I take a shower', 'Je prends une douche'],
    ['I eat breakfast', 'Je prends le petit-déjeuner|Je prends le petit déjeuner'], ['I drink coffee', 'Je bois du café'],
    ['I go to work', 'Je vais au travail'], ['I have lunch at noon', 'Je déjeune à midi'],
    ['I come home in the evening', 'Je rentre à la maison le soir|Je rentre le soir'], ['I cook dinner', 'Je prépare le dîner'],
    ['I watch television', 'Je regarde la télévision|Je regarde la télé'], ['I read a book', 'Je lis un livre'],
    ['I go to bed at eleven', 'Je me couche à vingt-trois heures|Je me couche à onze heures'],
    ['I am tired', 'Je suis fatigué|Je suis fatiguée'], ['Every day', 'Tous les jours'],
    ['At the weekend I rest', 'Le week-end, je me repose'], ['I work a lot', 'Je travaille beaucoup']
  ]},
  { id: 6, title: "L'heure et les jours", tip: "Days and months have no capital letter in French: lundi, mai. Telling the time uses « heures »: « il est trois heures ».", en: 'Time and days', level: 'A1', phrases: [
    ['What time is it?', 'Quelle heure est-il ?'], ["It is three o'clock", 'Il est trois heures'],
    ['It is half past two', 'Il est deux heures et demie'], ['It is a quarter to six', 'Il est six heures moins le quart'],
    ['Monday, Tuesday, Wednesday', 'Lundi, mardi, mercredi'], ['Thursday, Friday', 'Jeudi, vendredi'],
    ['Saturday and Sunday', 'Samedi et dimanche'], ['Today is Monday', "Aujourd'hui, c'est lundi|Nous sommes lundi"],
    ['Today, tomorrow, yesterday', "Aujourd'hui, demain, hier"], ['What day is it?', 'Quel jour sommes-nous ?|On est quel jour ?'],
    ['The meeting is on Friday', 'La réunion est vendredi'], ['In the morning and in the afternoon', "Le matin et l'après-midi"],
    ['At what time?', 'À quelle heure ?'], ['My birthday is in May', 'Mon anniversaire est en mai'], ['I am late', 'Je suis en retard']
  ]},
  { id: 7, title: 'À table', tip: "« Je voudrais » (I would like) is the polite way to order. « Du, de la, de l', des » mean “some”: du pain, de l'eau.", en: 'Food and restaurants', level: 'A1', phrases: [
    ['A table for two, please', "Une table pour deux, s'il vous plaît"], ['The menu, please', "La carte, s'il vous plaît|Le menu, s'il vous plaît"],
    ['I would like a coffee', 'Je voudrais un café'], ['I would like the chicken', 'Je voudrais le poulet'],
    ['A bottle of water, please', "Une bouteille d'eau, s'il vous plaît"],
    ['What do you recommend?', "Qu'est-ce que vous recommandez ?|Que recommandez-vous ?"],
    ['I am hungry', "J'ai faim"], ['I am thirsty', "J'ai soif"], ["I don't eat pork", 'Je ne mange pas de porc'],
    ["It's delicious", "C'est délicieux"], ['The bill, please', "L'addition, s'il vous plaît"],
    ['Can I pay by card?', 'Je peux payer par carte ?|Puis-je payer par carte ?'], ['Enjoy your meal', 'Bon appétit'],
    ['With some bread, please', "Avec du pain, s'il vous plaît"], ['Without sugar', 'Sans sucre']
  ]},
  { id: 8, title: 'Faire les courses', tip: "After a negative, « un, une, du, des » become « de »: « J'ai du riz » → « Je n'ai pas de riz ».", en: 'Shopping', level: 'A1', phrases: [
    ['I am looking for a shirt', 'Je cherche une chemise'], ["It's too expensive", "C'est trop cher"],
    ['Do you have a smaller size?', 'Vous avez une taille plus petite ?|Avez-vous une taille plus petite ?'],
    ['Can I try it on?', "Je peux l'essayer ?|Puis-je l'essayer ?"], ["I'll take it", 'Je le prends|Je la prends'],
    ['A kilo of tomatoes', 'Un kilo de tomates'], ['Where is the bakery?', 'Où est la boulangerie ?'],
    ['I need some rice', "J'ai besoin de riz"], ['The supermarket is closed', 'Le supermarché est fermé'],
    ["It's open until eight", "C'est ouvert jusqu'à vingt heures|C'est ouvert jusqu'à huit heures"],
    ['Do you have a bag?', 'Vous avez un sac ?|Avez-vous un sac ?'], ['Here is my card', 'Voici ma carte'],
    ['Can I have a receipt?', 'Je peux avoir un reçu ?|Je peux avoir le ticket ?'], ["That's all, thank you", "C'est tout, merci"],
    ["It's not expensive", "Ce n'est pas cher"]
  ]},
  { id: 9, title: 'En ville', tip: "Directions to « vous » end in -ez: « tournez, allez, traversez ». To « tu »: « tourne, va, traverse ».", en: 'Getting around town', level: 'A1+', phrases: [
    ['Where is the station?', 'Où est la gare ?'], ['Go straight ahead', 'Allez tout droit|Va tout droit'],
    ['Turn left', 'Tournez à gauche|Tourne à gauche'], ['Turn right', 'Tournez à droite|Tourne à droite'],
    ["It's next to the bank", "C'est à côté de la banque"], ['Is it far from here?', "C'est loin d'ici ?|Est-ce que c'est loin d'ici ?"],
    ["It's five minutes on foot", "C'est à cinq minutes à pied"], ['I am lost', 'Je suis perdu|Je suis perdue'],
    ['Where is the nearest metro?', 'Où est le métro le plus proche ?'], ['Opposite the hotel', "En face de l'hôtel"],
    ['At the end of the street', 'Au bout de la rue'], ['I am looking for the pharmacy', 'Je cherche la pharmacie'],
    ['Can you show me on the map?', 'Pouvez-vous me montrer sur le plan ?|Vous pouvez me montrer sur la carte ?'],
    ['Cross the bridge', 'Traversez le pont|Traverse le pont'], ['Thank you for your help', 'Merci pour votre aide|Merci de votre aide']
  ]},
  { id: 10, title: 'Voyager', tip: "« à » + city (à Lyon), « en » + most countries ending in -e (en France), « au » + masculine countries (au Nigeria).", en: 'Travel and hotels', level: 'A1+', phrases: [
    ['A ticket to Lyon, please', "Un billet pour Lyon, s'il vous plaît"], ['A return ticket', 'Un aller-retour|Un billet aller-retour'],
    ['What time does the train leave?', 'À quelle heure part le train ?'], ['Which platform?', 'Quel quai ?|C’est quel quai ?'],
    ['I have a reservation', "J'ai une réservation"], ['For three nights', 'Pour trois nuits'],
    ['Is breakfast included?', 'Le petit-déjeuner est compris ?|Le petit déjeuner est compris ?|Le petit-déjeuner est inclus ?'],
    ['Here is my passport', 'Voici mon passeport'], ['The flight is delayed', 'Le vol est en retard|Le vol est retardé'],
    ['Where can I take a taxi?', 'Où est-ce que je peux prendre un taxi ?|Où puis-je prendre un taxi ?'],
    ['I am going to the airport', "Je vais à l'aéroport"], ['My suitcase is heavy', 'Ma valise est lourde'],
    ['I am on holiday', 'Je suis en vacances'], ['I am here for work', 'Je suis ici pour le travail|Je suis là pour le travail'],
    ['The room key, please', "La clé de la chambre, s'il vous plaît"]
  ]},
  { id: 11, title: 'Au travail', tip: "Use « dans » for a field (dans le pétrole), « pour » for a company (pour une entreprise) and « sur » for a platform (sur une plateforme).", en: 'At work', level: 'A2', phrases: [
    ['I work in oil and gas', 'Je travaille dans le pétrole et le gaz'], ['I work for a big company', 'Je travaille pour une grande entreprise'],
    ['I have a meeting at ten', "J'ai une réunion à dix heures"], ['My boss is very busy', 'Mon chef est très occupé|Mon patron est très occupé'],
    ['I work in an office', 'Je travaille dans un bureau'], ['I work on a platform at sea', 'Je travaille sur une plateforme en mer'],
    ['I analyse seismic data', "J'analyse des données sismiques"],
    ['Can you send me the report?', "Pouvez-vous m'envoyer le rapport ?|Vous pouvez m'envoyer le rapport ?|Tu peux m'envoyer le rapport ?"],
    ['The deadline is Friday', 'La date limite est vendredi'], ['I am part of the team', "Je fais partie de l'équipe"],
    ['Safety first', "La sécurité d'abord"], ["I'm working from home today", "Je télétravaille aujourd'hui|Je travaille à la maison aujourd'hui"],
    ['My colleagues are nice', 'Mes collègues sont sympas|Mes collègues sont sympathiques'],
    ["I'm on leave next week", 'Je suis en congé la semaine prochaine'], ["Let's start the meeting", 'Commençons la réunion']
  ]},
  { id: 12, title: 'Hier', tip: "Past tense = avoir + past participle: « j'ai mangé ». Verbs of movement like aller and arriver use être instead: « je suis allé(e) ».", en: 'Talking about the past', level: 'A2', phrases: [
    ['Yesterday I worked a lot', "Hier, j'ai beaucoup travaillé"], ['I ate rice', "J'ai mangé du riz"],
    ['I went to the market', 'Je suis allé au marché|Je suis allée au marché'], ['I watched a film', "J'ai regardé un film"],
    ['I slept well', "J'ai bien dormi"], ['I called my mother', "J'ai appelé ma mère"],
    ['We visited Paris', 'Nous avons visité Paris|On a visité Paris'], ["I didn't understand", "Je n'ai pas compris"],
    ['Have you finished?', 'Vous avez fini ?|Avez-vous fini ?|Tu as fini ?'], ['I read the report', "J'ai lu le rapport"],
    ['She arrived late', 'Elle est arrivée en retard'], ['I took the bus', "J'ai pris le bus"],
    ['Last week I was in Lagos', "La semaine dernière, j'étais à Lagos"], ['I bought a phone', "J'ai acheté un téléphone"],
    ['I forgot my keys', "J'ai oublié mes clés"]
  ]},
  { id: 13, title: 'Demain', tip: "Near future = aller + infinitive: « je vais manger » (I'm going to eat). Negative: « je ne vais pas sortir ».", en: 'Plans and the future', level: 'A2', phrases: [
    ['Tomorrow I am going to work', 'Demain, je vais travailler'], ['I am going to call you', "Je vais vous appeler|Je vais t'appeler"],
    ['We are going to eat together', 'Nous allons manger ensemble|On va manger ensemble'],
    ['What are you going to do this weekend?', "Qu'est-ce que vous allez faire ce week-end ?|Qu'est-ce que tu vas faire ce week-end ?"],
    ['I am going to visit my family', 'Je vais rendre visite à ma famille|Je vais voir ma famille'], ['It is going to rain', 'Il va pleuvoir'],
    ['Next year I am going to travel', "L'année prochaine, je vais voyager"], ['I am going to learn to drive', 'Je vais apprendre à conduire'],
    ['The meeting is going to start', 'La réunion va commencer'], ["I'm not going to go out", 'Je ne vais pas sortir'],
    ['Are you going to come?', 'Vous allez venir ?|Tu vas venir ?'], ['See you next week', 'À la semaine prochaine'],
    ['I hope you are well', 'J’espère que vous allez bien|J’espère que tu vas bien'],
    ["I'm going to finish soon", 'Je vais bientôt finir|Je vais finir bientôt'], ["Let's go!", 'On y va !']
  ]},
  { id: 14, title: 'Mon avis', tip: "« parce que » + reason. Before a vowel it becomes « parce qu' »: « parce qu'elle est belle ».", en: 'Opinions', level: 'A2', phrases: [
    ["I think it's a good idea", "Je pense que c'est une bonne idée"], ['I agree', "Je suis d'accord"],
    ["I don't agree", "Je ne suis pas d'accord"], ["In my opinion, it's too expensive", "À mon avis, c'est trop cher"],
    ['I like this city because it is beautiful', "J'aime cette ville parce qu'elle est belle"], ['I prefer tea', 'Je préfère le thé'],
    ['I love music', "J'adore la musique"], ["I don't like the cold", "Je n'aime pas le froid"], ["It's interesting", "C'est intéressant"],
    ["It's boring", "C'est ennuyeux"], ['What do you think?', "Qu'est-ce que vous en pensez ?|Qu'en pensez-vous ?|Qu'est-ce que tu en penses ?"],
    ["You're right", 'Vous avez raison|Tu as raison'], ['It depends', 'Ça dépend'], ["That's true", "C'est vrai"], ['Maybe', 'Peut-être']
  ]},
  { id: 15, title: 'Problèmes', tip: "« avoir mal à » + body part: « j'ai mal à la tête », « au ventre » (à + le = au), « aux dents » (à + les = aux).", en: 'Health and problems', level: 'A2', phrases: [
    ['I am sick', 'Je suis malade'], ['I have a headache', "J'ai mal à la tête"], ['My stomach hurts', "J'ai mal au ventre"],
    ['I need a doctor', "J'ai besoin d'un médecin"], ['Where is the hospital?', "Où est l'hôpital ?"], ['I have a fever', "J'ai de la fièvre"],
    ['Call an ambulance!', 'Appelez une ambulance !'], ['I lost my wallet', "J'ai perdu mon portefeuille"],
    ["My phone doesn't work", 'Mon téléphone ne marche pas|Mon téléphone ne fonctionne pas'],
    ['There is a problem with my room', 'Il y a un problème avec ma chambre'],
    ["The heating doesn't work", 'Le chauffage ne marche pas|Le chauffage ne fonctionne pas'],
    ['Can you help me?', "Pouvez-vous m'aider ?|Vous pouvez m'aider ?|Tu peux m'aider ?"], ["It's urgent", "C'est urgent"],
    ['I am allergic to peanuts', 'Je suis allergique aux cacahuètes|Je suis allergique à l’arachide'],
    ['I would like to make a complaint', 'Je voudrais faire une réclamation']
  ]},
  { id: 16, title: 'Au téléphone', tip: "On the phone, answer with « Allô ? ». « C'est de la part de qui ? » means “Who's calling?”.", en: 'On the phone', level: 'A2', phrases: [
    ['Hello? (on the phone)', 'Allô ?'], ['Who is speaking?', "Qui est à l'appareil ?|C'est de la part de qui ?"],
    ['This is Ada speaking', "C'est Ada à l'appareil|Ici Ada"], ['I would like to speak to Mr Martin', 'Je voudrais parler à Monsieur Martin'],
    ['One moment, please', "Un instant, s'il vous plaît|Un moment, s'il vous plaît"], ['He is not available', "Il n'est pas disponible"],
    ['Can I leave a message?', 'Je peux laisser un message ?|Puis-je laisser un message ?'],
    ['Can you call me back?', 'Pouvez-vous me rappeler ?|Vous pouvez me rappeler ?'], ["I'd like to make an appointment", 'Je voudrais prendre rendez-vous'],
    ['Is Tuesday OK for you?', 'Mardi, ça vous va ?|Est-ce que mardi vous convient ?'], ['Can you speak louder?', 'Pouvez-vous parler plus fort ?'],
    ['The line is bad', 'La ligne est mauvaise|Ça coupe'],
    ["I'll send you an email", 'Je vous envoie un e-mail|Je vous envoie un mail|Je vais vous envoyer un e-mail'],
    ['Thank you for calling', 'Merci de votre appel|Merci pour votre appel'], ['Goodbye, have a good evening', 'Au revoir, bonne soirée']
  ]}  ,
  { id: 17, title: "Quand j'étais petit", en: 'Childhood and old habits', level: 'A2+', tip: "Imparfait = the nous form of the present minus -ons, plus -ais, -ais, -ait, -ions, -iez, -aient: nous parlons → je parlais. Only être is irregular: j'étais.", phrases: [
    ['When I was little, I lived in Lagos', "Quand j'étais petit, j'habitais à Lagos|Quand j'étais petite, j'habitais à Lagos"],
    ['Every summer, we went to the village', 'Chaque été, nous allions au village|Chaque été, on allait au village'],
    ['My father worked in a bank', 'Mon père travaillait dans une banque'], ['I played football with my friends', 'Je jouais au football avec mes amis|Je jouais au foot avec mes amis'],
    ['It was hot', 'Il faisait chaud'], ['We had a big house', 'Nous avions une grande maison|On avait une grande maison'], ['My mother cooked very well', 'Ma mère cuisinait très bien'],
    ['I was very shy', "J'étais très timide"], ['We watched cartoons on Saturdays', 'Nous regardions des dessins animés le samedi|On regardait des dessins animés le samedi'],
    ['I wanted to be a doctor', 'Je voulais être médecin'], ['There were a lot of trees', "Il y avait beaucoup d'arbres"], ['My grandmother told stories', 'Ma grand-mère racontait des histoires'],
    ['I went to school on foot', "J'allais à l'école à pied"], ["We didn't have a car", "Nous n'avions pas de voiture|On n'avait pas de voiture"], ['It was a happy time', "C'était une époque heureuse"]
  ]},
  { id: 18, title: 'Il était une fois', en: 'Telling a story', level: 'A2+', tip: "The imparfait sets the scene (weather, feelings, what was going on); the passé composé moves the story (what happened next). « Je dormais quand le téléphone a sonné. »", phrases: [
    ['It was raining when I arrived', 'Il pleuvait quand je suis arrivé|Il pleuvait quand je suis arrivée'], ['I was sleeping when the phone rang', 'Je dormais quand le téléphone a sonné'],
    ['Suddenly, the lights went out', "Soudain, la lumière s'est éteinte"], ['We were eating when Marc called', 'Nous mangions quand Marc a appelé|On mangeait quand Marc a appelé'],
    ['She was tired, so she went to bed', "Elle était fatiguée, alors elle s'est couchée"], ['The street was empty', 'La rue était vide'],
    ['Then I opened the door', "Ensuite, j'ai ouvert la porte|Puis j'ai ouvert la porte"], ['There was a man in front of the house', 'Il y avait un homme devant la maison'],
    ['He was wearing a black coat', 'Il portait un manteau noir'], ['He asked me a question', "Il m'a posé une question"], ["I didn't know what to say", 'Je ne savais pas quoi dire'],
    ['Finally, we laughed', 'Finalement, nous avons ri|Finalement, on a ri'], ['At first, I was scared', "Au début, j'avais peur"], ['That day, everything changed', 'Ce jour-là, tout a changé'],
    ['It was the best day of my life', "C'était le plus beau jour de ma vie|C'était le meilleur jour de ma vie"]
  ]},
  { id: 19, title: 'Comparer', en: 'Comparing things', level: 'A2+', tip: "plus … que (more), moins … que (less), aussi … que (as). bon → meilleur (better), bien → mieux. The adjective still agrees: elle est plus grande.", phrases: [
    ['The train is faster than the bus', 'Le train est plus rapide que le bus'], ['This hotel is less expensive', 'Cet hôtel est moins cher'],
    ['She is as tall as her brother', 'Elle est aussi grande que son frère'], ['This coffee is better', 'Ce café est meilleur'],
    ["It's the best restaurant in the city", "C'est le meilleur restaurant de la ville"], ["It's the biggest company in Nigeria", "C'est la plus grande entreprise du Nigeria"],
    ['I work more than before', "Je travaille plus qu'avant"], ['I speak French better now', 'Je parle mieux français maintenant|Je parle mieux le français maintenant'],
    ["It's worse than yesterday", "C'est pire qu'hier"], ['He has more experience than me', "Il a plus d'expérience que moi"],
    ['There are fewer people today', "Il y a moins de monde aujourd'hui"], ["It's hotter in Lagos than in Paris", "Il fait plus chaud à Lagos qu'à Paris"],
    ["It's the most interesting book", "C'est le livre le plus intéressant"], ['I prefer the old version', "Je préfère l'ancienne version"], ['Paris is bigger than Lyon', 'Paris est plus grand que Lyon|Paris est plus grande que Lyon']
  ]},
  { id: 20, title: 'Je voudrais', en: 'Polite requests and “if…”', level: 'A2+', tip: "Conditional = future stem + imparfait endings: je voudrais, j'irais, ce serait. « Si » + imparfait → conditional: Si j'avais le temps, je voyagerais.", phrases: [
    ['I would like a room with a view', 'Je voudrais une chambre avec vue'], ['Could you help me?', "Pourriez-vous m'aider ?|Tu pourrais m'aider ?"],
    ['It would be better to wait', "Ce serait mieux d'attendre|Il vaudrait mieux attendre"], ['If I had time, I would travel more', "Si j'avais le temps, je voyagerais plus"],
    ['If it rains, we will stay at home', "S'il pleut, nous resterons à la maison|S'il pleut, on restera à la maison"],
    ['What would you do in my place?', "Que feriez-vous à ma place ?|Qu'est-ce que tu ferais à ma place ?"], ['I would go to Canada', "J'irais au Canada"],
    ['You should rest', 'Vous devriez vous reposer|Tu devrais te reposer'], ['We could meet on Monday', 'Nous pourrions nous voir lundi|On pourrait se voir lundi'],
    ['I would love to come', "J'aimerais beaucoup venir|J'adorerais venir"], ['If I were you, I would accept', "Si j'étais vous, j'accepterais|Si j'étais toi, j'accepterais|À votre place, j'accepterais"],
    ['Would you have a pen?', 'Auriez-vous un stylo ?|Tu aurais un stylo ?'], ['That would be great', 'Ce serait génial'], ['I would prefer tea', 'Je préférerais du thé'],
    ['If I won the lottery, I would buy a house', "Si je gagnais au loto, j'achèterais une maison"]
  ]},
  { id: 21, title: 'Y et en', en: 'The little words y and en', level: 'B1', tip: "« y » replaces à + a place or thing (J'y vais = I'm going there). « en » replaces de + something, or a quantity (J'en ai deux). Both go before the verb.", phrases: [
    ["I'm going there tomorrow", "J'y vais demain"], ['I think about it every day', "J'y pense tous les jours"], ['We live there', 'Nous y habitons|On y habite'],
    ['I have two of them', "J'en ai deux"], ['Do you want some?', 'Vous en voulez ?|Tu en veux ?|En voulez-vous ?'], ['He talks about it a lot', 'Il en parle beaucoup'],
    ['There are some in the fridge', 'Il y en a dans le frigo'], ["I've never been there", "Je n'y suis jamais allé|Je n'y suis jamais allée"], ["I don't want any", "Je n'en veux pas"],
    ["Let's go!", 'Allons-y !'], ['I need it', "J'en ai besoin"], ["Don't think about it", "N'y pense pas|N'y pensez pas"],
    ['How many do you have?', 'Combien en avez-vous ?|Tu en as combien ?'], ["I'm used to it", "J'y suis habitué|J'y suis habituée"], ["I'm coming back from there", "J'en reviens"]
  ]},
  { id: 22, title: 'Qui, que, où', en: 'Linking ideas', level: 'B1', tip: "« qui » is the subject of the next verb (l'homme qui parle); « que » is the object (le livre que je lis); « où » is a place or time (la ville où j'habite); « dont » replaces de (le livre dont je parle).", phrases: [
    ['The man who works with me is Nigerian', "L'homme qui travaille avec moi est nigérian"], ['The book that I am reading is interesting', 'Le livre que je lis est intéressant'],
    ['The city where I live is beautiful', "La ville où j'habite est belle"], ['The colleague I called is on leave', "Le collègue que j'ai appelé est en congé"],
    ['The day when I arrived, it was cold', 'Le jour où je suis arrivé, il faisait froid|Le jour où je suis arrivée, il faisait froid'],
    ["It's the person who helped me", "C'est la personne qui m'a aidé|C'est la personne qui m'a aidée"],
    ['The report you sent is very clear', 'Le rapport que vous avez envoyé est très clair|Le rapport que tu as envoyé est très clair'],
    ["That's what I want", "C'est ce que je veux"], ["That's what is important", "C'est ce qui est important"],
    ['The office where we work is new', 'Le bureau où nous travaillons est nouveau|Le bureau où on travaille est nouveau'],
    ['Do you know the woman who is speaking?', 'Vous connaissez la femme qui parle ?|Tu connais la femme qui parle ?'],
    ['The film we saw was excellent', "Le film que nous avons vu était excellent|Le film qu'on a vu était excellent"],
    ['The field we are exploring is offshore', 'Le champ que nous explorons est en mer'], ['I have a friend whose brother is a pilot', "J'ai un ami dont le frère est pilote"],
    ['The restaurant I told you about is closed', "Le restaurant dont je vous ai parlé est fermé|Le restaurant dont je t'ai parlé est fermé"]
  ]},
  { id: 23, title: 'Il faut que', en: 'Necessity, wishes and doubt', level: 'B1', tip: "After « il faut que », wishes, feelings and doubt, French uses the subjunctive: take the ils form (ils partent → part-) and add -e, -es, -e, -ions, -iez, -ent. Key irregulars: sois, aie, fasse, aille, puisse.", phrases: [
    ['I have to leave', 'Il faut que je parte'], ['You must come', 'Il faut que vous veniez|Il faut que tu viennes'],
    ['I want you to be happy', 'Je veux que tu sois heureux|Je veux que tu sois heureuse|Je veux que vous soyez heureux'],
    ['It is important that we finish today', "Il est important que nous finissions aujourd'hui|Il est important qu'on finisse aujourd'hui"],
    ["I'm happy that you are here", 'Je suis content que vous soyez là|Je suis contente que vous soyez là|Je suis content que tu sois là|Je suis contente que tu sois là'],
    ['We have to do the report', "Il faut que nous fassions le rapport|Il faut qu'on fasse le rapport"], ['I would like you to call me', "J'aimerais que vous m'appeliez|J'aimerais que tu m'appelles"],
    ["It's possible that he is late", "Il est possible qu'il soit en retard"], ['I doubt that it is true', 'Je doute que ce soit vrai'],
    ['Before you leave, call me', 'Avant que tu partes, appelle-moi|Avant que vous partiez, appelez-moi'], ['Although it is late, I am working', "Bien qu'il soit tard, je travaille"],
    ["I'm afraid it might rain", "J'ai peur qu'il pleuve"], ['You have to speak French here', 'Il faut parler français ici'], ['I think that he is right', "Je pense qu'il a raison"],
    ["I don't think that he is right", "Je ne pense pas qu'il ait raison"]
  ]},
  { id: 24, title: 'En réunion', en: 'Meetings and professional French', level: 'B1', tip: "Professional French is more formal: « nous » rather than « on », full negatives with « ne », and linking words like cependant, d'une part… d'autre part, pour résumer.", phrases: [
    ["Let's start, shall we?", 'On commence ?|Nous commençons ?'], ["I'd like to present our results", "Je voudrais vous présenter nos résultats|J'aimerais vous présenter nos résultats"],
    ['According to the data, the field is promising', "Selon les données, le champ est prometteur|D'après les données, le champ est prometteur"],
    ['I agree with you on this point', "Je suis d'accord avec vous sur ce point"],
    ["I'm not sure that's a good idea", 'Je ne suis pas sûr que ce soit une bonne idée|Je ne suis pas sûre que ce soit une bonne idée'],
    ['Could you clarify that?', 'Pourriez-vous préciser ?|Pourriez-vous clarifier ce point ?'], ['What is the deadline?', 'Quelle est la date limite ?|Quel est le délai ?'],
    ['We need to reduce costs', 'Nous devons réduire les coûts|Il faut réduire les coûts'], ["Let's move on to the next point", 'Passons au point suivant'],
    ['To sum up', 'Pour résumer|En résumé'], ['On the one hand… on the other hand…', "D'une part… d'autre part…"],
    ['However, there are risks', 'Cependant, il y a des risques|Pourtant, il y a des risques'], ["I'll send you the minutes", 'Je vous enverrai le compte rendu|Je vous envoie le compte rendu'],
    ['Does anyone have questions?', "Quelqu'un a des questions ?|Est-ce que quelqu'un a des questions ?"], ['Thank you all for your attention', 'Merci à tous pour votre attention|Merci à tous de votre attention']
  ]}
];
// Chat levels and the stage you must pass to open each.
window.CHAT_LEVELS = [
  { level: 1, after: 8, name: 'Chat level 1', desc: 'Slow, simple French using words from stages 1–8. English translation always shown.' },
  { level: 2, after: 12, name: 'Chat level 2', desc: 'Everyday topics, past and future. Tap a line to see the English.' },
  { level: 3, after: 16, name: 'Chat level 3', desc: 'Natural speed, opinions and role-plays. English hidden unless you ask.' },
  { level: 4, after: 24, name: 'Chat level 4', desc: 'B1: meetings, debates, telling stories and solving problems — natural French, English only on request.' }
];

window.PASS_MARK = 80;          // % needed in each test
window.STRICT_ACCENTS_FROM = 9; // from this stage, missing accents count as mistakes in writing
window.HIDE_FRENCH_FROM = 9;    // from this stage, the speaking test shows only the English

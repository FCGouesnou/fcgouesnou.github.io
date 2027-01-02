/*
  FC Gouesnou - Espace club
  Fichier : espace/aide.js (dépôt GitHub fcgouesnou.github.io)
  Rôle : aide de l'application (bouton « ? » de l'en-tête). Rubriques choisies selon le profil connecté
         (famille, joueur, coach ou dirigeant, CODIR, commission partenaires, trésorier, secrétariat,
         bureau, administrateur) ; la rubrique de l'onglet affiché est ouverte d'office.
         Onglet « RACI du bureau » : matrice des responsabilités lue dans la base (tables raci et
         raci_fonctions), réservée au bureau ; chaque ligne peut être ouverte plus tard au CODIR.
         Pendant un « Voir en tant que », l'aide suit le profil de la personne observée.
         Captures d'écran (dossier espace/aide, images WebP) : produites à partir de la vraie application
         avec des données fictives, régénérées à chaque version qui change l'apparence (IMAGES_VERSION).
  Version : 1.16 - 02/01/2027 - libellé du bouton « 📷 Autorisations »
            1.15 - 02/01/2027 - « Mes équipes » : une équipe à la fois
            1.14 - 01/01/2027 - Partenaires, Dons et Frais des coachs dans Administration ; fin de la consultation par le CODIR
            1.13 - 01/01/2027 - rubrique « Autorisations photos »
            1.12 - 01/01/2027 - ergonomie 0.41 : rubrique « Mon compte », barre d'onglets en bas, actualisation sans bouton
            1.11 - 08/12/2026 - Attestations dans Administration
            1.10 - 21/11/2026 - « Responsable du direct » ; accès ouvert par les parents jusqu'à 15 ans
            1.9 - 21/11/2026 - accès des enfants dès U12, ouvert par les parents
            1.8 - 21/11/2026 - bouton « Matchs passés »
            1.7 - 21/11/2026 - photos du match dans la rubrique du direct
            1.6 - 21/11/2026 - captures d'écran dans les rubriques (touchez une image pour l'agrandir)
            1.5 - 21/11/2026 - onglet « Signaler » : bug, évolution ou question, avec captures d'écran, suivi des demandes
            1.4 - 21/11/2026 - rubrique « Direct du match et statistiques »
            1.3 - 21/11/2026 - rubriques « Voir en tant que » (présidents) et onglet Administration
            1.2 - 21/11/2026 - vocabulaire : « présidents, trésorier, secrétaire » au lieu de « bureau », onglet « RACI »
            1.1 - 21/11/2026 - prise en main : glisser vers le bas, bouton « Mettre à jour »
            1.0 - 21/11/2026 - première version
*/
export function initAide({ sb, el, ouvrirFenetre, fermerFenetre, toast, contexte }) {

  // ---------- Profil ----------
  async function profil() {
    const { data } = await sb.rpc('mes_roles');
    const roles = new Set((data || []).map(r => r.role));
    const cx = contexte();
    return {
      roles, clubId: ((data || [])[0] || {}).club_id || null,
      admin: roles.has('admin'), codir: roles.has('codir'),
      bureau: roles.has('admin') || roles.has('bureau'),
      commission: roles.has('partenaires'), finances: roles.has('finances'), secretariat: roles.has('secretariat'),
      partenaires: ['admin', 'partenaires', 'finances', 'secretariat', 'bureau'].some(r => roles.has(r)),
      attestations: ['admin', 'finances', 'secretariat'].some(r => roles.has(r)),
      coach: cx.coach, famille: cx.famille, joueur: cx.joueur, vue: cx.vue, apercu: cx.apercu,
    };
  }

  // ---------- Rubriques ----------
  // pour(p) : la rubrique est montrée si vrai ; vues : onglets pour lesquels elle s'ouvre d'office
  const P = (...l) => el('p', {}, ...l);
  const L = (...items) => el('ul', {}, items.map(x => el('li', {}, x)));
  const B = (t) => el('strong', {}, t);
  const RUBRIQUES = [
    { id: 'debut', titre: 'Prise en main', pour: () => true, captures: () => [['accueil', 'La carte du prochain match, en haut de l\'onglet À venir']], contenu: () => [
      P('L\'Espace club est l\'application du FC Gouesnou. Elle s\'ouvre à l\'adresse fcgouesnou.github.io/espace, avec votre compte Google du club ou un code reçu par e-mail.'),
      L([B('Installer'), ' : sur iPhone, Safari > Partager > « Sur l\'écran d\'accueil » ; sur Android, bouton « Installer l\'application ».'],
        [B('Mon compte'), ' : le rond à vos initiales, en haut à droite. Notifications de cet appareil, accès de vos enfants, données personnelles et déconnexion.'],
        [B('Notifications'), ' : bouton « Activer » de la carte d\'accueil ou de « Mon compte ». Sur iPhone, l\'application doit être installée. Sans notification, un e-mail vous prévient.'],
        [B('Onglets'), ' : sur téléphone, en bas de l\'écran. Au-delà de quatre, les derniers sont rangés sous « Plus ».'],
        [B('Actualiser'), ' : glissez l\'écran vers le bas depuis le haut de la page. Les données se rechargent aussi d\'elles-mêmes quand vous revenez dans l\'application. Quand une nouvelle version est publiée, une carte « Mettre à jour » apparaît en haut de l\'accueil.'],
        'En haut de l\'accueil, une seule carte à la fois : la plus importante.',
        'Aucune notification entre 21 h et 8 h, sauf une annulation du jour même.'),
    ] },
    { id: 'convocations', titre: 'Répondre aux convocations', vues: ['avenir'], pour: (p) => p.famille || p.joueur || p.coach, captures: () => [['reponse', 'Un geste pour répondre ; l\'heure de rendez-vous est encadrée']], contenu: (p) => [
      P('L\'onglet « À venir » montre les événements de vos équipes et de vos enfants. Répondez en un geste : ', B('Présent'), ', ', B('Absent'), ' ou ', B('Incertain'), '.'),
      L('Date limite : 48 h avant un match, 24 h avant un entraînement. Les retardataires sont relancés.',
        'Le motif d\'absence est facultatif et n\'est vu que par les coachs.',
        'Les prénoms et réponses des autres convoqués sont visibles, jamais leurs motifs.',
        'Un désistement après « Présent » prévient le coach : changez votre réponse dès que possible.',
        'Un joueur répond lui-même à partir de 16 ans ; ses parents gardent la main.'),
      p.famille ? P(B('Dès U12'), ' et jusqu\'à 15 ans, vous pouvez autoriser votre enfant à répondre lui-même depuis son téléphone : « Mon compte » > « Accès de mes enfants », avec sa propre adresse e-mail. Vous êtes prévenu de chacune de ses réponses et pouvez la modifier ; il ne voit ni le covoiturage, ni les tâches, ni les téléphones. Vous pouvez retirer cet accès à tout moment.') : null,
      p.famille ? P('Pendant le pilote, les réponses aux convocations se font uniquement ici, plus dans SportEasy.') : null,
    ] },
    { id: 'autorisations', titre: 'Autorisations photos', pour: (p) => p.famille || p.joueur || p.coach || p.admin || p.roles.has('secretariat'), contenu: (p) => [
      P('Le club demande votre accord pour les photos prises pendant ses activités. Chaque réponse est facultative et indépendante ; un refus n\'a aucune conséquence sur la licence.'),
      (p.famille || p.joueur) ? L([B('Où répondre'), ' : « Mon compte » (le rond à vos initiales, en haut à droite) > « Mes autorisations », ou bouton « Répondre » de la carte d\'accueil.'],
        [B('Questions'), ' : photos réservées au club (Espace club et photothèque) ; publication sur le site ; publication sur les réseaux sociaux. « Oui » ou « Non », rien n\'est coché d\'avance.'],
        [B('Enfant mineur'), ' : un parent répond, avec l\'avis de l\'enfant s\'il est en âge de comprendre, et coche la case de l\'accord de l\'autre parent (ou « personne d\'autre n\'exerce l\'autorité parentale ») ; sans cette case, aucun « Oui » n\'est enregistré. Un joueur majeur répond lui-même.'],
        [B('Après'), ' : un récapitulatif part par e-mail. Vous pouvez changer d\'avis à tout moment (« Modifier ») ; un « Non » donné plus tard masque aussitôt les photos dans l\'Espace club.'],
        'Sans réponse, la réponse vaut refus.') : null,
      p.coach ? P(B('Coachs et dirigeants'), ' : bouton « 📷 Autorisations » de l\'onglet Mes équipes : qui ne doit pas être photographié ou publié (une réponse manquante vaut refus). Le dépôt de photos des matchs peut être suspendu pour l\'équipe le temps du recueil. En cas de retrait d\'un accord, les photos des matchs du joueur reviennent « à valider » : supprimez celles où il apparaît.') : null,
      (p.admin || p.roles.has('secretariat')) ? P(B('Suivi'), ' : Administration > Autorisations : réponses par équipe, liste des familles sans réponse, « Relancer » (au plus une fois par semaine pour chacune)', p.admin ? ', suspension ou reprise du dépôt de photos par équipe.' : '.') : null,
    ] },
    { id: 'covoiturage', titre: 'Covoiturage', vues: ['avenir'], pour: (p) => p.famille || p.coach, captures: () => [['covoiturage', 'Voitures proposées et places recherchées']], contenu: () => [
      P('Pour les matchs et tournois à venir, à domicile comme à l\'extérieur (pas les entraînements).'),
      L([B('Je propose des places'), ' : nombre de places libres pour d\'autres joueurs, sans compter votre enfant, lieu et heure de départ.'],
        [B('Je cherche une place'), ' : la demande disparaît dès qu\'une place est réservée.'],
        [B('Réserver pour…'), ' et ', B('Libérer'), ' ; le conducteur est prévenu.'],
        'Le coach peut vous désigner comme conducteur : vous êtes notifié et pouvez refuser.',
        'Les téléphones ne sont visibles qu\'entre le conducteur, les familles de ses passagers et les coachs.'),
    ] },
    { id: 'taches', titre: 'Tâches du match', vues: ['avenir'], pour: (p) => p.famille || p.joueur || p.coach, captures: () => [['taches', '« Je prends » pour s\'engager sur une tâche']], contenu: () => [
      P('Sur chaque carte de match, la ligne « Tâches » montre qui s\'occupe de quoi : lavage des maillots, ballons, chasubles, gourdes, pharmacie...'),
      L([B('Je prends'), ' pour vous engager, ', B('Je ne peux plus'), ' pour libérer la tâche.'],
        'Le lavage des maillots est ouvert aux parents, en rotation.',
        'Le nettoyage du vestiaire n\'est jamais confié aux parents : les coachs jusqu\'aux U13, les joueurs à partir des U14.'),
    ] },
    { id: 'direct', titre: 'Direct du match, photos et statistiques', vues: ['avenir'], pour: (p) => p.famille || p.joueur || p.coach, captures: (p) => p.coach ? [['direct-saisie', 'Saisie du direct : un bouton par action'], ['photos', 'Photos du match : valider celles des familles'], ['statistiques', 'Statistiques de l\'équipe']] : [['direct-famille', 'Le direct, mis à jour toutes les 30 secondes'], ['photos', 'Photos du match, visibles après validation']], contenu: (p) => [
      P('Sur la carte d\'un match, « Suivre le direct » affiche le score et le fil du match : buts (buteur, passeur, minute), remplacements, cartons. L\'écran se met à jour tout seul toutes les 30 secondes.'),
      p.coach ? L([B('Saisie'), ' : un bouton par action (But, But adverse, Remplacement, Carton, Note) ; la minute est proposée d\'après l\'heure du coup d\'envoi, modifiable. Une erreur se supprime avec la croix.'],
          [B('Composition de départ'), ' : touchez les titulaires ; le temps de jeu de chacun en dépend.'],
          [B('Responsable du direct'), ' : confiez la saisie du direct à un parent ou un dirigeant présent ; il est prévenu par notification. Ce rôle n\'a rien à voir avec le dirigeant délégué de la feuille de match FFF.'],
          [B('Statistiques'), ' (onglet Mes équipes ou depuis le direct) : bilan, buteurs, passeurs, temps de jeu, cartons, présence aux entraînements, matchs de la saison.'])
        : P('« Statistiques » montre les chiffres de votre enfant (ou les vôtres) : matchs joués, temps de jeu, buts, passes, présence aux entraînements. Ceux de toute l\'équipe sont réservés aux coachs.'),
      P(B('📷 Photos'), ' (depuis le direct) : ajoutez vos photos du match, réduites automatiquement. ', p.coach
        ? 'Les vôtres sont visibles tout de suite ; celles des familles attendent votre accord : « Valider » ou « Refuser » (vous êtes prévenu par notification).'
        : 'Elles sont visibles de l\'équipe après validation du coach ; vous pouvez supprimer les vôtres tant qu\'elles ne sont pas validées.',
        ' Les photos sont réservées à l\'équipe et au club, et copiées chaque nuit dans le Drive photos du club.'),
      P(B('⏮ Matchs passés'), ' (en haut de « À venir » et de « Mes équipes ») : retrouvez le direct, les photos et la composition des matchs déjà joués, sur les quatre derniers mois.'),
    ] },
    { id: 'equipes', titre: 'Mes équipes (coachs et dirigeants)', vues: ['coach'], pour: (p) => p.coach, captures: () => [['mes-equipes', 'Réponses détaillées, relance et modification']], contenu: () => [
      P('L\'onglet « Mes équipes » montre quatre semaines d\'événements avec les réponses détaillées, motifs compris.'),
      P(B('Plusieurs équipes'), ' : choisissez l\'équipe dans la rangée de pastilles en haut de l\'onglet (ou « Toutes »). L\'écran, les matchs passés et « + Nouvel événement » suivent l\'équipe choisie ; le choix est retenu sur l\'appareil.'),
      L([B('+ Nouvel événement'), ' : match, tournoi, entraînement ou réunion ; lieu choisi par commune puis terrain.'],
        [B('Relancer'), ' les sans-réponse (au plus toutes les 6 heures).'],
        [B('Modifier'), ' ou ', B('Annuler'), ' : tous les convoqués sont notifiés. Un simple changement de casse du lieu ne notifie personne.'],
        [B('Composer les équipes A, B, C'), ' pour une équipe à sous-groupes (U12-U13).'],
        [B('Fiche du match'), ' : réponses, voitures, joueurs sans place, tâches. Elle vous est envoyée 24 h avant le match à partir du 4 janvier.'],
        [B('Tâches de match'), ' (en tête de l\'onglet) : garder ou retirer une tâche du club, ajouter une tâche propre à l\'équipe ; ', B('Confier à…'), ' depuis la carte du match.'],
        [B('Désigner un conducteur'), ' depuis le covoiturage : liste par joueur, avec ses parents.']),
      P('Pendant le pilote, SportEasy reste la source du calendrier (reprise chaque heure) ; ne demandez plus les présences dans SportEasy.'),
    ] },
    { id: 'partenaires', titre: 'Partenaires', vues: ['admin'], pour: (p) => p.partenaires, contenu: (p) => [
      P('Onglet « Administration », sous-menu « Partenaires » (réservé aux présidents, au trésorier, au secrétaire et à la commission partenaires). Il remplace l\'ancien module de l\'Espace club.'),
      L([B('Tableau de bord'), ' : encaissé et attendu de la saison, comparaison avec la saison précédente, listes de travail.'],
        [B('Entreprises'), ' : fiche avec contrats, échéances, paiements, coordonnées, contacts, documents et historique.'],
        'Les listes de travail sont actionnables : action faite, mail pré-rempli, relance à 7 jours, renouvellement.',
        'Une entreprise fermée ou dont le contact est parti est archivée (avec un motif), jamais supprimée.'),

      p.finances ? P(B('Contrôle compta'), ' : pour chaque écriture sans paiement, « Relier » crée le paiement, « Écarter » retire une écriture qui n\'est pas un partenariat (motif obligatoire).') : null,
      P('Vocabulaire : « partenaires », jamais « sponsors ».'),
    ] },
    { id: 'dons', titre: 'Dons et reçus fiscaux', vues: ['admin'], pour: (p) => p.commission || p.finances || p.secretariat || p.bureau, contenu: (p) => [
      P('Un don sans contrepartie donne un reçu fiscal (Cerfa 16216 entreprise, 11580 particulier). Un contrat avec panneau ou visibilité est du parrainage : facture, pas de reçu.'),
      p.bureau
        ? L([B('Aperçu du reçu'), ' : PDF officiel barré « non valable », pour vérifier.'],
            [B('Valider le reçu'), ' : numéro définitif AAAA-NNN, jamais libéré. Ne validez jamais un don de test.'],
            'À la validation, un e-mail avec le PDF signé part au trésorier, au secrétaire, aux présidents et à la commission.',
            [B('Envoyer par e-mail'), ' au donateur, depuis contact@ ; ', B('Annuler le reçu'), ' en cas d\'erreur (motif obligatoire), puis nouveau reçu.'],
            'Une demande de la commission arrive par e-mail aux présidents, au trésorier et au secrétaire : vérifiez, modifiez si besoin, puis validez.')
        : L([B('+ Demande de don'), ' : saisissez le donateur, le montant et le mode de paiement. Les présidents, le trésorier et le secrétaire sont prévenus par e-mail.'],
            'La validation, la signature et l\'envoi du reçu restent aux présidents, au trésorier et au secrétaire.',
            'Vous recevez par e-mail chaque reçu créé, avec le PDF.'),
      P('Pour une entreprise, l\'identité légale (raison sociale, SIREN, siège) vient de sa fiche : bouton « Identités à vérifier ».'),
    ] },
    { id: 'attestations', titre: 'Attestations de licence', vues: ['admin'], pour: (p) => p.attestations, contenu: () => [
      P('Onglet « Administration », sous-menu « Attestations ».'),
      P('Les demandes du formulaire « Nous contacter » arrivent chaque heure. Si le licencié est retrouvé avec certitude et la cotisation notée payée dans SportEasy, l\'attestation part seule.'),
      L('Sinon, la demande reste « à contrôler », avec le motif.',
        [B('C\'est bien ce licencié'), ' ou ', B('Rattacher'), ' quand le licencié n\'est pas retrouvé avec certitude.'],
        [B('Confirmer le paiement'), ' quand la cotisation n\'est pas notée (SumUp, famille, Pass Sport) ; corrigez aussi SportEasy.'],
        [B('Clore'), ' une demande en double ou sans objet : ne la supprimez pas, elle reviendrait.'],
        [B('Refuser'), ' envoie un e-mail au demandeur avec le motif.']),
    ] },
    { id: 'frais', titre: 'Frais des coachs', vues: ['admin'], pour: (p) => p.admin || p.bureau, contenu: () => [
      P('Relevé des trajets des coachs pour un reçu d\'abandon de frais. Le club ne rembourse pas : les frais lui sont abandonnés.'),
      L('Validez chaque trajet effectué ; la distance aller-retour est calculée par l\'IGN et reste modifiable.',
        'Renseignez la puissance fiscale du véhicule (case P.6 de la carte grise).',
        'Aucun reçu avant la délibération du CODIR autorisant le remboursement.'),
    ] },
    { id: 'apercu', titre: 'Voir en tant que', pour: (p) => p.roles.has('presidence') && !p.admin, contenu: () => [
      P('« Voir en tant que », dans « Mon compte » (le rond à vos initiales, en haut à droite), affiche l\'application telle qu\'un coach, un parent ou un joueur la voit : choisissez la personne, puis « Revenir à moi ».'),
      L('C\'est une lecture seule : aucun bouton n\'enregistre rien et personne n\'est prévenu.',
        'Chaque aperçu est noté dans le journal du club.',
        'Utile pour vérifier ce que voient les familles et les coachs avant de leur répondre.'),
    ] },
    { id: 'admin', titre: 'Administration', vues: ['admin'], pour: (p) => p.admin, contenu: () => [
      L([B('Onglet Administration'), ' : comptes ouverts et dernières connexions, personnes clés jamais connectées, adoption par équipe, activité des 7 derniers jours, points à traiter et derniers aperçus.'],
        [B('Voir en tant que'), ' (dans « Mon compte ») : l\'application telle qu\'une personne la voit, en lecture seule, notée au journal.'],
        [B('Mises à jour SportEasy'), ' : chaque nuit, les écarts avec SportEasy deviennent des propositions à appliquer ou ignorer ; rien n\'est appliqué seul.'],
        'Sauvegarde nocturne de toute la base dans le Drive (Commission IT), avec les reçus et les attestations en PDF.',
        'Toute suppression de données se décide avec le responsable informatique.'),
    ] },
    { id: 'donnees', titre: 'Vos données', pour: () => true, contenu: () => [
      P('L\'application garde le minimum : ni adresse postale, ni date de naissance complète, ni numéro de licence pour la vie des équipes. Les moins de 15 ans n\'ont pas de coordonnées propres.'),
      P('Exceptions : l\'adresse des donateurs (reçu fiscal) et les licences de la saison (attestations), lisibles seulement par les présidents, le trésorier et le secrétaire.'),
    ] },
    { id: 'contact', titre: 'Besoin d\'aide ?', pour: () => true, captures: () => [['signaler', 'Onglet Signaler : bug, évolution ou question']], contenu: (p) => [
      P('Onglet « Signaler » ci-dessus : 🐞 un bug, ✨ une idée d\'évolution ou 💬 une question, avec une capture d\'écran si besoin. Vous suivez la réponse dans « Mes demandes ».'),
      P(p.coach || p.famille ? 'Parlez-en d\'abord au coach de l\'équipe. ' : '', 'Pour un problème d\'accès ou de fonctionnement : Ronan Durand, responsable informatique du club, ou la rubrique « Nous contacter » du site.'),
    ] },
  ];
  // Version des captures : à changer à chaque régénération, pour contourner le cache des téléphones
  const IMAGES_VERSION = '0.44.1';
  function galerie(liste) {
    if (!liste || !liste.length) return null;
    return el('div', { class: 'aide-captures' }, liste.map(([nom, legende]) => {
      const src = 'aide/' + nom + '.webp?v=' + IMAGES_VERSION;
      return el('figure', { onclick: () => agrandir(src, legende) },
        el('img', { src, alt: legende, loading: 'lazy' }), el('figcaption', {}, legende));
    }));
  }
  function agrandir(src, legende) {
    const fond = el('div', { class: 'aide-zoom', onclick: () => fond.remove() },
      el('button', { class: 'fermer-x', 'aria-label': 'Fermer' }, '×'),
      el('img', { src, alt: legende }), el('p', {}, legende));
    const echap = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); fond.remove(); } };
    const obs = new MutationObserver(() => { if (!fond.isConnected) { document.removeEventListener('keydown', echap, true); obs.disconnect(); } });
    document.addEventListener('keydown', echap, true); obs.observe(document.body, { childList: true });
    document.body.append(fond);
  }
  const RUBRIQUE_VUE = { avenir: 'convocations', coach: 'equipes', admin: 'admin' };

  // ---------- Fenêtre ----------
  async function ouvrir(ongletInitial) {
    const p = await profil();
    // RACI : bureau ; CODIR seulement si des lignes lui ont été ouvertes (visible_pour = 'codir')
    p.raci = p.bureau;
    if (!p.raci && p.codir) { const { count } = await sb.from('raci').select('id', { count: 'exact', head: true }); p.raci = (count || 0) > 0; }
    let onglet = ongletInitial === 'signaler' ? 'signaler' : 'aide';
    ouvrirFenetre('Aide', (f) => {
      f.classList.add('large');
      const corps = el('div', {});
      const nav = el('div', { class: 'p-onglets' });
      const dessinerNav = () => {
        nav.replaceChildren(...[['aide', 'Aide'], ['signaler', 'Signaler'], ...(p.raci ? [['raci', 'RACI']] : [])].map(([k, t]) =>
          el('button', { class: 'onglet' + (onglet === k ? ' actif' : ''), onclick: () => { onglet = k; dessinerNav(); dessiner(); } }, t)));
      };
      const dessiner = () => { if (onglet === 'raci') dessinerRaci(corps, p); else if (onglet === 'signaler') dessinerSignaler(corps, p); else dessinerAide(corps, p); };
      dessinerNav(); dessiner();
      f.append(nav, corps, el('div', { class: 'boutons' }, el('button', { class: 'btn secondaire', onclick: fermerFenetre }, 'Fermer')));
    });
  }

  function profilLisible(p) {
    const l = [];
    if (p.admin) l.push('administrateur');
    if (p.bureau && !p.admin && !p.roles.has('presidence') && !p.finances && !p.secretariat) l.push('présidents, trésorier, secrétaire');
    if (p.roles.has('presidence')) l.push('présidence');
    if (p.finances) l.push('trésorier');
    if (p.secretariat) l.push('secrétariat');
    if (p.commission) l.push('commission partenaires');
    if (p.codir) l.push('CODIR');
    if (p.coach) l.push('coach ou dirigeant');
    if (p.famille) l.push('parent');
    if (p.joueur) l.push('joueur');
    return l.length ? l.join(', ') : 'membre du club';
  }

  function dessinerAide(z, p) {
    const actives = RUBRIQUES.filter(r => r.pour(p));
    // Administration réduite (trésorier, secrétaire) : la rubrique « Attestations »
    const cible = p.vue === 'admin' && !p.admin ? (p.partenaires ? 'partenaires' : 'attestations') : RUBRIQUE_VUE[p.vue];
    const ouverte = cible && actives.some(r => r.id === cible) ? cible : 'debut';
    z.replaceChildren(el('p', { class: 'petit' }, 'Aide adaptée à votre profil : ' + profilLisible(p) + '.' + (p.apercu ? ' (Aperçu : profil de la personne observée.)' : '')));
    for (const r of actives) {
      const d = el('details', { class: 'aide-rubrique' }, el('summary', {}, r.titre), el('div', { class: 'aide-texte' }, galerie(r.captures && r.captures(p)), r.contenu(p)));
      if (r.id === ouverte) d.open = true;
      z.append(d);
    }
  }

  // ---------- RACI ----------
  const LETTRES = [['r', 'R', 'Réalise'], ['a', 'A', 'Approuve'], ['c', 'C', 'Consulté'], ['i', 'I', 'Informé']];
  const separer = (t) => (t || '').split(',').map(x => x.trim()).filter(Boolean);
  let filtre = null;
  async function dessinerRaci(z, p) {
    z.replaceChildren(el('p', { class: 'petit' }, 'Chargement du RACI...'));
    const [{ data: lignes, error }, { data: fonctions }, { data: club }] = await Promise.all([
      sb.from('raci').select('*').order('ordre'),
      sb.from('raci_fonctions').select('*').order('ordre'),
      sb.from('clubs').select('raci_note').limit(1)]);
    if (error) { z.replaceChildren(el('p', { class: 'vide' }, 'RACI indisponible : ' + error.message)); return; }
    if (!lignes || !lignes.length) { z.replaceChildren(el('p', { class: 'vide' }, 'Aucune ligne de RACI visible pour votre profil.')); return; }
    // Fonctions de la personne ; le « Comité directeur » n'est retenu que pour un membre du CODIR hors bureau
    const mesFonctions = (fonctions || []).filter(f => f.role_lie && p.roles.has(f.role_lie) && !(f.role_lie === 'codir' && p.bureau)).map(f => f.fonction);
    const note = ((club || [])[0] || {}).raci_note;
    z.replaceChildren(
      el('p', { class: 'petit' }, 'Qui fait quoi entre les présidents, le trésorier, le secrétaire et les commissions. ', B('R'), ' réalise, ', B('A'), ' approuve et rend compte (une seule fonction), ', B('C'), ' est consulté avant, ', B('I'), ' est informé après.' + (note ? ' ' + note : '')));
    // Filtre par fonction
    const puces = el('div', { class: 'raci-filtres' });
    const liste = el('div', { class: 'raci-liste' });
    const choisir = (f) => { filtre = f; dessinerPuces(); dessinerListe(); };
    const dessinerPuces = () => puces.replaceChildren(
      el('button', { class: 'raci-puce' + (!filtre ? ' actif' : ''), onclick: () => choisir(null) }, 'Tout'),
      mesFonctions.length ? el('button', { class: 'raci-puce' + (filtre === '*moi' ? ' actif' : ''), onclick: () => choisir('*moi') }, 'Mes responsabilités') : null,
      ...(fonctions || []).map(f => el('button', { class: 'raci-puce' + (filtre === f.fonction ? ' actif' : ''), title: f.titulaires || '', onclick: () => choisir(f.fonction) }, f.fonction)));
    const cibles = () => filtre === '*moi' ? mesFonctions : filtre ? [filtre] : [];
    const dessinerListe = () => {
      liste.replaceChildren();
      const c = cibles();
      const visibles = lignes.filter(l => !c.length || LETTRES.some(([k]) => separer(l[k]).some(x => c.includes(x))));
      if (!visibles.length) { liste.append(el('p', { class: 'vide' }, 'Aucune activité pour cette fonction.')); return; }
      let domaine = null;
      for (const l of visibles) {
        if (l.domaine !== domaine) { domaine = l.domaine; liste.append(el('h4', { class: 'raci-domaine' }, domaine)); }
        liste.append(el('div', { class: 'raci-carte' },
          el('div', { class: 'raci-activite' }, l.activite),
          el('div', { class: 'raci-lignes' }, LETTRES.map(([k, lettre, sens]) => {
            const noms = separer(l[k]);
            return el('div', { class: 'raci-ligne' + (noms.some(x => c.includes(x)) ? ' moi' : '') },
              el('span', { class: 'raci-lettre raci-' + k, title: sens }, lettre),
              el('span', {}, noms.length ? noms.join(', ') : '-'));
          })),
          l.precisions ? el('div', { class: 'petit raci-precision' }, l.precisions) : null));
      }
    };
    dessinerPuces(); dessinerListe();
    const legende = el('details', { class: 'aide-rubrique' }, el('summary', {}, 'Qui occupe chaque fonction'),
      el('div', { class: 'aide-texte' }, el('ul', {}, (fonctions || []).map(f => el('li', {}, B(f.fonction), f.titulaires ? ' : ' + f.titulaires : '')))));
    z.append(puces, liste, legende,
      el('p', { class: 'petit' }, 'Les modifications du RACI se décident en réunion des présidents, du trésorier et du secrétaire, puis sont reportées par le responsable informatique.'));
  }

  // ---------- Signaler : bug, évolution, question ----------
  const TYPES = {
    bug: { ico: '🐞', titre: 'Un bug', texte: 'Quelque chose ne marche pas comme prévu : un bouton sans effet, un message d\'erreur, une information fausse ou un écran mal affiché.',
      aide: 'Ce que vous faisiez, ce qui s\'est passé, ce que vous attendiez. Exemple : « J\'ai touché Présent pour Léo, le bouton est resté gris. »', exemple: 'Ex. Le bouton Présent ne répond pas' },
    evolution: { ico: '✨', titre: 'Une évolution', texte: 'Une idée pour améliorer l\'application : une nouvelle fonction, un écran plus simple, une information qui manque.',
      aide: 'Votre idée et ce qu\'elle apporterait. Exemple : « Pouvoir voir les anniversaires des joueurs, pour le goûter. »', exemple: 'Ex. Afficher la météo du match' },
    question: { ico: '💬', titre: 'Une question', texte: 'Vous ne trouvez pas comment faire quelque chose, ou vous voulez une explication.',
      aide: 'Ce que vous cherchez à faire. Exemple : « Comment proposer des places dans ma voiture ? »', exemple: 'Ex. Comment répondre pour mes deux enfants ?' },
  };
  const STATUTS = { nouveau: 'Reçue', en_cours: 'En cours', fait: 'Traitée', refuse: 'Non retenue' };
  async function dessinerSignaler(z, p) {
    const cx = contexte();
    z.replaceChildren(el('p', { class: 'petit' }, 'Un souci ou une idée ? Choisissez le type de demande : le responsable informatique est prévenu et vous répond dans l\'application.'));
    if (cx.apercu) { z.append(el('p', { class: 'vide' }, 'Pas de signalement pendant un aperçu « Voir en tant que ».')); return; }
    const choix = el('div', { class: 'sig-choix' });
    for (const [k, t] of Object.entries(TYPES)) choix.append(el('button', { class: 'sig-carte sig-' + k, onclick: () => formulaire(z, p, k) },
      el('span', { class: 'sig-ico' }, t.ico), el('strong', {}, t.titre), el('span', {}, t.texte)));
    z.append(choix, el('details', { class: 'aide-rubrique' }, el('summary', {}, 'Comment faire une capture d\'écran ?'),
      el('div', { class: 'aide-texte' }, L([B('iPhone'), ' : appuyez en même temps sur le bouton latéral et le bouton volume haut.'],
        [B('Android'), ' : appuyez en même temps sur le bouton marche et le bouton volume bas.'],
        [B('Ordinateur'), ' : Windows + Maj + S (Windows), ou Cmd + Maj + 4 (Mac).'],
        'La capture va dans vos photos : ajoutez-la ensuite avec « Ajouter une capture ».'))));
    // Mes demandes
    const { data: mes } = await sb.from('retours').select('id, type, titre, statut, reponse, cree_le').eq('user_id', cx.uid).order('cree_le', { ascending: false }).limit(20);
    if (mes && mes.length) {
      z.append(el('h4', { class: 'p-titre' }, 'Mes demandes'));
      for (const r of mes) z.append(el('div', { class: 'sig-ligne' },
        el('span', { class: 'sig-ico' }, TYPES[r.type].ico),
        el('div', {}, el('strong', {}, r.titre), el('small', {}, new Date(r.cree_le).toLocaleDateString('fr-FR') + ' · ' + STATUTS[r.statut]),
          r.reponse ? el('div', { class: 'sig-reponse' }, 'Réponse : ' + r.reponse) : null),
        el('span', { class: 'sig-statut st-' + r.statut }, STATUTS[r.statut])));
    }
  }
  // Image réduite (1600 px, JPEG) avant envoi
  function reduire(fichier) {
    return new Promise((ok, ko) => {
      const img = new Image(); const url = URL.createObjectURL(fichier);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob((b) => b ? ok(b) : ko(new Error('Image illisible')), 'image/jpeg', 0.82);
      };
      img.onerror = () => ko(new Error('Image illisible')); img.src = url;
    });
  }
  function formulaire(z, p, type) {
    const t = TYPES[type], cx = contexte();
    const titre = el('input', { class: 'champ', maxlength: 120, placeholder: t.exemple });
    const desc = el('textarea', { class: 'champ', rows: 5, maxlength: 4000, placeholder: t.aide });
    const fichiers = [];
    const vignettes = el('div', { class: 'sig-vignettes' });
    const entree = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    entree.onchange = () => { for (const f of entree.files) if (fichiers.length < 3) fichiers.push(f); entree.value = ''; dessinerVignettes(); };
    const dessinerVignettes = () => vignettes.replaceChildren(...fichiers.map((f, i) => el('div', { class: 'sig-vignette' },
      el('img', { src: URL.createObjectURL(f), alt: '' }), el('button', { onclick: () => { fichiers.splice(i, 1); dessinerVignettes(); } }, '×'))),
      fichiers.length < 3 ? el('button', { class: 'mini', onclick: () => entree.click() }, '📷 Ajouter une capture') : null);
    dessinerVignettes();
    z.replaceChildren(
      el('div', { class: 'sig-entete sig-' + type }, el('span', { class: 'sig-ico' }, t.ico), el('div', {}, el('strong', {}, t.titre), el('span', {}, t.texte))),
      el('label', { class: 'direct-champ' }, el('span', {}, 'En une phrase'), titre),
      el('label', { class: 'direct-champ' }, el('span', {}, 'Le détail'), desc),
      el('div', { class: 'direct-champ' }, el('span', {}, 'Captures d\'écran (3 au plus, facultatif)'), vignettes, entree),
      el('p', { class: 'petit' }, 'Ajouté automatiquement : écran « ' + (cx.ecran || 'Accueil') + ' », version ' + cx.version + ', type d\'appareil.'),
      el('div', { class: 'boutons' },
        el('button', { class: 'btn secondaire', onclick: () => dessinerSignaler(z, p) }, 'Retour'),
        el('button', { class: 'btn principal', onclick: async (e) => {
          if (titre.value.trim().length < 3) { toast('Écrivez votre demande en une phrase.'); return; }
          const b = e.currentTarget; b.disabled = true; b.textContent = 'Envoi...';
          try {
            const captures = [];
            for (const f of fichiers) {
              const blob = await reduire(f);
              const chemin = cx.uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.jpg';
              const { error: e1 } = await sb.storage.from('retours').upload(chemin, blob, { contentType: 'image/jpeg' });
              if (e1) throw e1;
              captures.push(chemin);
            }
            const { error: e2 } = await sb.from('retours').insert({ club_id: cx.club, personne_id: cx.fiche || null, type, titre: titre.value.trim(),
              description: desc.value.trim() || null, ecran: cx.ecran, version: cx.version, appareil: navigator.userAgent.slice(0, 250), captures });
            if (e2) throw e2;
            toast('Merci ! Votre demande est envoyée.');
            dessinerSignaler(z, p);
          } catch (err) { toast('Envoi impossible : ' + (err.message || err)); b.disabled = false; b.textContent = 'Envoyer'; }
        } }, 'Envoyer')));
    setTimeout(() => titre.focus(), 50);
  }

  return { ouvrir, signaler: () => ouvrir('signaler') };
}

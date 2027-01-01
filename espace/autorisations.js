/*
  FC Gouesnou - Espace club
  Fichier : espace/autorisations.js (dépôt GitHub fcgouesnou.github.io)
  Rôle : autorisations photos (chargé à la demande).
         - « Mes autorisations » (rubrique « Mon compte ») : pour chaque licencié dont la personne répond
           (elle-même si majeure, ses enfants mineurs), Oui ou Non sans choix précoché aux questions
           « Photos réservées au club » et « Publication » (site ; réseaux sociaux) ; pour un mineur, case
           « l'autre parent est d'accord » exigée pour tout Oui ; résumé, historique, « Modifier » ;
           récapitulatif par e-mail envoyé par la base (fonction autorisations_enregistrer).
         - Coachs et dirigeants : qui ne doit pas être photographié ou publié (autorisations_equipe).
         - Administrateurs et secrétariat : suivi par équipe, relance, suspension du dépôt de photos
           (autorisations_suivi, autorisations_relancer, equipe_photos_suspendre).
  Version : 1.0 - 01/01/2027 - première version (maquette validée par Ronan Durand le 01/01/2027)
*/
export function initAutorisations({ sb, el, ouvrirFenetre, fermerFenetre, toast, enApercu }) {
  const FUSEAU = 'Europe/Paris';
  const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const quand = (d) => fmt.format(new Date(d)).replace(':', ' h ').replace(' à ', ' à ');
  const QUESTIONS = ['club', 'site', 'reseaux'];
  const LIB = { club: 'Photos réservées au club', site: 'Publication sur le site', reseaux: 'Publication sur les réseaux sociaux' };
  const ouiNon = (v) => v === true ? el('span', { class: 'r-oui' }, 'Oui') : v === false ? el('span', { class: 'r-non' }, 'Non') : el('span', { class: 'r-sans' }, 'Sans réponse');
  const manquantes = (l) => QUESTIONS.filter(q => !l.reponses || !l.reponses[q]).length;
  const accorde = (l, prenom) => (/^[aeiouyéèêh]/i.test(prenom) ? 'd\'' : 'de ') + prenom;

  // Nombre de réponses attendues (carte d'accueil, Mon compte)
  function attendues(d) { return ((d && d.licencies) || []).reduce((n, l) => n + manquantes(l), 0); }

  // ---------- Mes autorisations ----------
  function ouvrir(d, apres) {
    const liste = (d && d.licencies) || [];
    const edition = new Set(liste.filter(l => manquantes(l) > 0).map(l => l.id));
    const choix = {}; // id -> { club, site, reseaux, autre }
    const lecture = enApercu();
    ouvrirFenetre('Mes autorisations', (f) => {
      const zone = el('div', {}); f.append(zone);
      const ajouter = (...n) => zone.append(...n.flat().filter(x => x !== null && x !== undefined && x !== false));
      const dessiner = () => {
        zone.replaceChildren();
        ajouter(el('div', { class: 'aut-intro' }, 'Le FC Gouesnou vous demande votre accord pour l\'utilisation des photos. Chaque réponse est facultative et indépendante. Un refus n\'a aucune conséquence sur la licence ni sur la participation aux activités. Vous pouvez changer d\'avis à tout moment sur cet écran.'));
        if (!liste.length) ajouter(el('p', { class: 'vide' }, 'Aucun licencié rattaché à votre compte n\'est concerné.'));
        for (const l of liste) ajouter(edition.has(l.id) && !lecture ? blocEdition(l) : blocResume(l));
        if ([...edition].length && !lecture) {
          const reste = liste.filter(l => edition.has(l.id)).reduce((n, l) => n + QUESTIONS.filter(q => (choix[l.id] || {})[q] === undefined).length, 0);
          ajouter(el('p', { class: 'aut-manque' }, reste ? reste + ' réponse' + (reste > 1 ? 's' : '') + ' à donner. Une question sans réponse vaut refus.' : 'Toutes les réponses sont données.'),
            el('div', { class: 'boutons' }, el('button', { class: 'btn secondaire', onclick: fermerFenetre }, 'Fermer'),
              el('button', { class: 'btn principal', onclick: enregistrer }, 'Enregistrer mes réponses')));
        } else ajouter(el('div', { class: 'boutons' }, el('button', { class: 'btn secondaire', onclick: fermerFenetre }, 'Fermer')));
        ajouter(el('div', { class: 'aut-mentions' },
          el('div', {}, el('b', {}, 'Responsable : '), 'Football Club de Gouesnou, représenté par ses présidents.'),
          el('div', {}, el('b', {}, 'Conservation : '), 'les photos des matchs sont gardées trois saisons, sauf demande de retrait. Vos réponses sont gardées avec leur date tant que le licencié est au club, puis une saison.'),
          el('div', {}, el('b', {}, 'Retrait : '), 'si vous répondez « Non » plus tard, les photos concernées sont aussitôt masquées dans l\'Espace club, puis retirées des publications du club.'),
          el('div', {}, el('b', {}, 'Contact : '), 'rubrique « Nous contacter » du site, catégorie « Secrétariat ». Vous pouvez aussi saisir la ',
            el('a', { href: 'https://www.cnil.fr/fr/plaintes', target: '_blank', rel: 'noopener' }, 'CNIL'), '. Voir la page ',
            el('a', { href: '../donnees-personnelles.html', target: '_blank', rel: 'noopener' }, '« Données personnelles »'), '.')));
      };
      const boutons = (l, q) => {
        const c = choix[l.id] || (choix[l.id] = {});
        return el('div', { class: 'aut-on' }, [[true, 'Oui', 'oui'], [false, 'Non', 'non']].map(([v, t, k]) =>
          el('button', { class: k + (c[q] === v ? ' choisi' : ''), 'aria-pressed': String(c[q] === v), onclick: () => { c[q] = v; dessiner(); } }, t)));
      };
      const blocEdition = (l) => {
        const c = choix[l.id] || (choix[l.id] = {});
        const nom = l.prenom + ' ' + l.nom, parent = l.qualite === 'parent';
        return el('div', { class: 'aut-licencie' },
          el('div', { class: 'aut-nom' }, nom, el('small', {}, [l.equipes, l.age ? l.age + ' ans' : null].filter(Boolean).join(' · '))),
          el('div', { class: 'aut-qui' }, parent ? 'Vous répondez en tant que parent. Si ' + l.prenom + ' est en âge de comprendre, demandez-lui son avis.' : 'Vous répondez pour vous-même.'),
          el('div', { class: 'aut-question' }, el('div', { class: 'aut-qtitre' }, 'Photos réservées au club'),
            el('div', { class: 'aut-qtexte' }, parent
              ? 'J\'accepte que ' + nom + ' soit photographié(e) pendant les activités du club et que ces photos soient visibles par son équipe et par le club dans l\'Espace club et la photothèque.'
              : 'J\'accepte d\'être photographié(e) pendant les activités du club et que ces photos soient visibles par mon équipe et par le club dans l\'Espace club et la photothèque.'),
            el('div', { class: 'aut-large' }, boutons(l, 'club'))),
          el('div', { class: 'aut-question' }, el('div', { class: 'aut-qtitre' }, 'Publication'),
            el('div', { class: 'aut-qtexte' }, 'J\'accepte que des photos ' + (parent ? accorde(l, nom) : 'de moi') + ' soient publiées :'),
            el('div', { class: 'aut-sous' }, el('span', {}, 'sur le site internet du FC Gouesnou'), boutons(l, 'site')),
            el('div', { class: 'aut-sous' }, el('span', {}, 'sur les réseaux sociaux du FC Gouesnou'), boutons(l, 'reseaux'))),
          parent ? el('label', { class: 'aut-autre' }, el('input', { type: 'checkbox', checked: !!c.autre, onchange: (e) => { c.autre = e.target.checked; } }),
            el('span', {}, 'L\'autre parent ' + accorde(l, l.prenom) + ' est d\'accord avec ces réponses (ou personne d\'autre n\'exerce l\'autorité parentale).')) : null,
          !manquantes(l) ? el('button', { class: 'mini', onclick: () => { edition.delete(l.id); delete choix[l.id]; dessiner(); } }, 'Annuler la modification') : null);
      };
      const blocResume = (l) => {
        const r = l.reponses || {};
        const der = QUESTIONS.map(q => r[q]).filter(Boolean).sort((a, b) => new Date(b.le) - new Date(a.le))[0];
        return el('div', { class: 'aut-licencie' },
          el('div', { class: 'aut-nom' }, l.prenom + ' ' + l.nom, el('small', {}, [l.equipes, l.age ? l.age + ' ans' : null].filter(Boolean).join(' · '))),
          el('div', { class: 'aut-resume' }, QUESTIONS.map(q => el('div', {}, el('span', {}, LIB[q]), ouiNon(r[q] ? r[q].reponse : null)))),
          der ? el('div', { class: 'petit' }, 'Réponse du ' + quand(der.le) + (der.par ? ', par ' + der.par : '') + (der.qualite === 'parent' ? ' (parent)' + (der.autre_parent ? ', accord de l\'autre parent confirmé' : '') : '') + '.') : null,
          (l.historique || []).length ? el('details', { class: 'aut-historique' }, el('summary', {}, 'Historique'),
            el('ul', {}, l.historique.map(h => el('li', {}, quand(h.le) + (h.par ? ' - ' + h.par : '') + ' : ' +
              QUESTIONS.filter(q => h.reponses[q] !== undefined).map(q => ({ club: 'club', site: 'site', reseaux: 'réseaux' })[q] + ' ' + (h.reponses[q] ? 'oui' : 'non')).join(', '))))) : null,
          lecture ? null : el('div', { class: 'boutons-carte' }, el('button', { class: 'mini', onclick: () => {
            choix[l.id] = { club: r.club ? r.club.reponse : undefined, site: r.site ? r.site.reponse : undefined, reseaux: r.reseaux ? r.reseaux.reponse : undefined,
              autre: QUESTIONS.some(q => r[q] && r[q].autre_parent) };
            edition.add(l.id); dessiner(); } }, 'Modifier')));
      };
      async function enregistrer(e) {
        const b = e.target; b.disabled = true;
        try {
          for (const l of liste.filter(x => edition.has(x.id))) {
            const c = choix[l.id] || {};
            if (l.qualite === 'parent' && !c.autre && QUESTIONS.some(q => c[q] === true)) {
              toast('Pour ' + l.prenom + ' : cochez la case de l\'accord de l\'autre parent pour enregistrer un « Oui ».'); b.disabled = false; return;
            }
          }
          let n = 0;
          for (const l of liste.filter(x => edition.has(x.id))) {
            const c = choix[l.id] || {};
            const { data: r, error } = await sb.rpc('autorisations_enregistrer', { p_licencie: l.id, p_club: c.club ?? null, p_site: c.site ?? null,
              p_reseaux: c.reseaux ?? null, p_autre_parent: l.qualite === 'parent' ? !!c.autre : null });
            if (error) throw error;
            n += (r && r.enregistrees) || 0;
          }
          toast(n ? 'Réponses enregistrées. Un récapitulatif part par e-mail.' : 'Aucun changement.');
          const { data: d2 } = await sb.rpc('mes_autorisations');
          if (apres) apres(d2);
          ouvrir(d2, apres);
        } catch (err) { toast('Erreur : ' + (err.message || err)); b.disabled = false; }
      }
      dessiner();
    });
  }

  // ---------- Coachs et dirigeants ----------
  async function equipe(id, nom) {
    const { data, error } = await sb.rpc('autorisations_equipe', { p_equipe: id });
    if (error) { toast('Erreur : ' + error.message); return; }
    const liste = data || [];
    const marques = (j) => j.club !== true ? [el('span', { class: 'm m-rouge' }, j.club === false ? 'Aucune photo' : 'Sans réponse = aucune photo')]
      : [j.site !== true ? el('span', { class: 'm m-orange' }, 'Pas sur le site') : null, j.reseaux !== true ? el('span', { class: 'm m-orange' }, 'Pas sur les réseaux') : null].filter(Boolean);
    const aSignaler = liste.filter(j => marques(j).length);
    const complets = liste.length - aSignaler.length;
    const refus = liste.filter(j => j.club === false || (j.club === true && (j.site === false || j.reseaux === false))).length;
    const sans = liste.filter(j => j.club == null).length;
    ouvrirFenetre('Autorisations photos - ' + nom, (f) => {
      f.append(el('p', { class: 'petit' }, liste.length + ' joueurs · ' + complets + ' accord' + (complets > 1 ? 's' : '') + ' complet' + (complets > 1 ? 's' : '') + ' · ' + refus + ' refus (tout ou partie) · ' + sans + ' sans réponse'),
        el('p', { class: 'petit' }, 'Une réponse manquante vaut refus. Avant de photographier ou de publier, vérifiez cette liste.'),
        ...aSignaler.map(j => el('div', { class: 'aut-joueur' }, el('span', {}, j.prenom + ' ' + j.initiale + '.'), el('span', { class: 'aut-marques' }, ...marques(j)))),
        complets ? el('p', { class: 'petit', style: 'margin-top:8px' }, aSignaler.length ? 'Les ' + complets + ' autres joueurs ont tout accepté.' : 'Tous les joueurs ont tout accepté.') : null,
        el('div', { class: 'boutons' }, el('button', { class: 'btn secondaire', onclick: fermerFenetre }, 'Fermer')));
    });
  }

  // ---------- Suivi (administrateurs, secrétariat) ----------
  async function suivi(corps, admin, rafraichir) {
    corps.replaceChildren(el('p', { class: 'petit' }, 'Chargement...'));
    const { data, error } = await sb.rpc('autorisations_suivi');
    if (error) { corps.replaceChildren(el('p', { class: 'vide' }, 'Suivi indisponible : ' + error.message)); return; }
    const eqs = data || [];
    const tot = eqs.reduce((a, q) => a + q.licencies, 0), rep = eqs.reduce((a, q) => a + q.repondu, 0);
    const lecture = enApercu();
    corps.replaceChildren(
      el('div', { class: 'p-resume' },
        el('div', {}, el('strong', {}, String(tot)), el('span', {}, 'licenciés concernés')),
        el('div', {}, el('strong', {}, String(rep)), el('span', {}, 'ont répondu')),
        el('div', {}, el('strong', {}, String(tot - rep)), el('span', {}, 'sans réponse'))),
      ...eqs.map(q => {
        const d = el('div', { class: 'p-ligne aut-suivi' },
          el('div', { class: 'p-ligne-nom' }, q.nom, el('small', {}, q.licencies + ' licenciés · ' + q.repondu + ' réponses · ' + q.sans_reponse.length + ' sans réponse · ' + q.refus + ' refus' +
            (q.photos_suspendues ? ' · dépôt de photos suspendu' : ''))));
        const liste = el('details', { class: 'details-liste' }, el('summary', {}, 'Sans réponse (' + q.sans_reponse.length + ')'),
          ...q.sans_reponse.map(p => el('div', { class: 'ligne-joueur' }, el('span', {}, p.nom), el('small', {}, p.relance_le ? 'relancé le ' + new Date(p.relance_le).toLocaleDateString('fr-FR') : ''))));
        const actions = el('div', { class: 'p-boutons' },
          !lecture && q.sans_reponse.length ? el('button', { class: 'mini principal', onclick: async (e) => {
            if (!confirm('Relancer les familles sans réponse de ' + q.nom + ' ? (au plus une fois par semaine pour chacune)')) return;
            e.target.disabled = true;
            const { data: n, error: er } = await sb.rpc('autorisations_relancer', { p_equipe: q.id });
            toast(er ? 'Erreur : ' + er.message : n ? n + ' famille' + (n > 1 ? 's' : '') + ' relancée' + (n > 1 ? 's' : '') + '.' : 'Personne à relancer : déjà relancé cette semaine.');
            suivi(corps, admin, rafraichir);
          } }, 'Relancer les familles sans réponse') : null,
          admin && !lecture ? el('button', { class: 'mini', onclick: async () => {
            const s = !q.photos_suspendues;
            if (!confirm((s ? 'Suspendre' : 'Reprendre') + ' le dépôt de photos des matchs pour ' + q.nom + ' ?')) return;
            const { error: er } = await sb.rpc('equipe_photos_suspendre', { p_equipe: q.id, p_suspendre: s });
            toast(er ? 'Erreur : ' + er.message : s ? 'Dépôt de photos suspendu.' : 'Dépôt de photos repris.');
            suivi(corps, admin, rafraichir);
          } }, q.photos_suspendues ? 'Reprendre le dépôt de photos' : 'Suspendre le dépôt de photos') : null);
        return el('div', { class: 'aut-bloc' }, d, q.sans_reponse.length ? liste : null, actions);
      }),
      el('p', { class: 'petit' }, 'La relance envoie une notification (ou un e-mail) aux parents des mineurs et aux majeurs sans réponse, avec le chemin « Mon compte > Mes autorisations ». Une réponse manquante vaut refus.'));
    if (rafraichir) rafraichir(tot - rep);
  }

  return { ouvrir, equipe, suivi, attendues };
}

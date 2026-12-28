/* ===== VECTA LOUNGE : tout ce qui change est ici. PLATS, PRIX, ADRESSE ET HORAIRES SONT DES EXEMPLES À CONFIRMER ===== */
window.RESTO = {
  verifie: false,                   // passer à true quand le nom, le numéro, l'adresse, les horaires et TOUS les prix sont ceux du client
  demo: true,                       // false : retire la mention d'exemple
  mention: 'Site de présentation : plats, boissons, prix, horaires, quartiers et photos sont des exemples, à confirmer par Vecta Lounge.',
  nom: 'Vecta Lounge',
  accroche: 'Vecta Lounge, à manger et à boire à Yaoundé',
  whatsapp: '',                     // numéro du lounge à confirmer. Vide : WhatsApp demande à qui envoyer
  adresse: 'Yaoundé, adresse à confirmer',
  itineraire: 'https://www.google.com/maps/search/?api=1&query=Yaound%C3%A9',
  horaires: [['12:00', '23:00'], ['11:00', '23:00'], ['11:00', '23:00'], ['11:00', '23:00'], ['11:00', '23:00'], ['11:00', '23:00'], ['11:00', '23:00']],
  creneaux: ['12:00', '12:30', '13:00', '13:30', '18:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'],
  tablesMax: 20,
  livraison: [{ z: 'Centre-ville', p: 1000 }, { z: 'Bastos, Nlongkak', p: 1500 }, { z: 'Mvan, Odza', p: 2000 }],
  categories: [['plats', 'Plats'], ['braise', 'À la braise'], ['matin', 'Petite faim'], ['jus', 'Jus et fraîcheurs'], ['bar', 'Le bar'], ['acc', 'Accompagnements']],
  plats: [
    { id: 'ndole', c: 'plats', n: 'Ndolé crevettes', d: 'Feuilles amères, pâte d’arachide, crevettes et bœuf', p: 3500, i: 'img/ndole.jpg', f: '#f6b21c', nappe: '#fec009', une: 1, acc: 1 },
    { id: 'folere', c: 'jus', n: 'Jus de foléré', d: 'Fleurs d’hibiscus infusées, menthe, servi bien frais', p: 1000, i: 'img/v-folere.webp', vide: 'v-vide-long', verre: 1, f: '#d3202e', une: 1, opts: [['Glaçons', ['Avec glaçons', 'Sans glaçons']], ['Sucre', ['Sucre normal', 'Peu sucré', 'Sans sucre']]] },
    { id: 'poisson', c: 'braise', n: 'Poisson braisé', d: 'Bar entier mariné, sauce verte et piment', p: 5000, i: 'img/poisson.jpg', f: '#f6b21c', nappe: '#7ccfc3', une: 1, acc: 1 },
    { id: 'mojito', c: 'jus', n: 'Citron menthe', d: 'Citron vert pressé, menthe fraîche, eau pétillante, sans alcool', p: 2000, i: 'img/v-mojito.webp', vide: 'v-vide-long', verre: 1, f: '#8fbf45', une: 1, opts: [['Glaçons', ['Avec glaçons', 'Sans glaçons']], ['Sucre', ['Sucre normal', 'Peu sucré', 'Sans sucre']]] },
    { id: 'dg', c: 'plats', n: 'Poulet DG', d: 'Poulet sauté, plantain mûr, carottes et haricots verts', p: 5000, i: 'img/dg.jpg', f: '#f6b21c', nappe: '#ff9a4d', une: 1 },
    { id: 'cocktail', c: 'bar', n: 'Cocktail Vecta', d: 'La coupe dorée de la maison, zeste d’orange. Avec alcool, réservé aux adultes', p: 4000, i: 'img/v-or.webp', vide: 'v-vide-coupe', verre: 1, f: '#e8842a', une: 1, opts: [['Version', ['Avec alcool', 'Sans alcool']]] },
    { id: 'soya', c: 'braise', n: 'Soya', d: 'Cinq brochettes de bœuf, oignon et piment sec', p: 1500, i: 'img/soya.jpg', f: '#f6b21c', nappe: '#ff8570' },
    { id: 'gingembre', c: 'jus', n: 'Jus de gingembre', d: 'Gingembre frais, citron, une pointe de miel', p: 1000, i: 'img/v-gingembre.webp', vide: 'v-vide-long', verre: 1, f: '#d9a441', opts: [['Glaçons', ['Avec glaçons', 'Sans glaçons']], ['Sucre', ['Sucre normal', 'Peu sucré', 'Sans sucre']]] },
    { id: 'eru', c: 'plats', n: 'Eru', d: 'Feuilles émincées, huile rouge, bœuf et poisson fumé, avec water fufu', p: 3000, i: 'img/eru.jpg', f: '#f6b21c', nappe: '#bcd95a' },
    { id: 'ananas', c: 'jus', n: 'Ananas orange', d: 'Ananas mixé et orange pressée', p: 1500, i: 'img/v-ananas.webp', vide: 'v-vide-long', verre: 1, f: '#f0a51e', opts: [['Glaçons', ['Avec glaçons', 'Sans glaçons']], ['Sucre', ['Sucre normal', 'Peu sucré', 'Sans sucre']]] },
    { id: 'taro', c: 'plats', n: 'Taro sauce jaune', d: 'Taro pilé, sauce jaune, viande et tripes', p: 3000, i: 'img/taro.jpg', f: '#f6b21c', nappe: '#ffd84a' },
    { id: 'vin', c: 'bar', n: 'Vin rouge', d: 'Le verre. Avec alcool, réservé aux adultes', p: 3000, i: 'img/v-vin.webp', vide: 'v-vide-vin', verre: 1, f: '#a3182c', opts: [['Service', ['Au verre']]] },
    { id: 'beignets', c: 'matin', n: 'Beignets haricots', d: 'Beignets chauds et haricots rouges mijotés', p: 1000, i: 'img/beignets.jpg', f: '#f6b21c', nappe: '#f3b98a' },
    { id: 'koki', c: 'matin', n: 'Koki', d: 'Gâteau de cornille à l’huile rouge, cuit en feuille', p: 1500, i: 'img/koki.jpg', f: '#f6b21c', nappe: '#9fd0e6' },
    { id: 'biere', c: 'bar', n: 'Bière, 65 cl', p: 1000 }, { id: 'soda', c: 'bar', n: 'Soda, 33 cl', p: 600 }, { id: 'eau', c: 'bar', n: 'Eau minérale, 1,5 l', p: 500 },
    { id: 'plantain', c: 'acc', n: 'Plantain frit', p: 500 }, { id: 'baton', c: 'acc', n: 'Bâton de manioc', p: 500 }, { id: 'miondo', c: 'acc', n: 'Miondo', p: 500 }, { id: 'riz', c: 'acc', n: 'Riz blanc', p: 500 }
  ],
  accompagnements: ['Plantain frit', 'Bâton de manioc', 'Miondo', 'Riz blanc'],
  piment: ['Sans piment', 'Piment à part', 'Bien pimenté']
};

# Publicités Meta — Noël 2026

Vidéos : `video/out/glaciora-<langue>.mp4` (1080 × 1920, 33 s, sans son), rendues le 2026-12-02 avec `npm run data` puis
`npm run render -- en fr de it sk cs hr sl ro fi da sv`, puis `es pt nb ka` le même jour (pays ajoutés aux pubs 1 et 2). Produits et prix réels du site à cette date (8 articles : vestes et
pantalon Rossignol / Picture Organic Clothing, patins Bauer Supreme F30, casque CCM 70 Combo, gants CCM Tacks XR80).

Textes des annonces repris de la page `/campagne/noel` (messages `campaigns.noel`, déjà traduits sur le site) et des lignes
de la vidéo : rien de nouveau à faire relire. Bouton : « Acheter ». Aucun prix barré, aucune remise, aucune livraison gratuite.

## Les trois publicités

| Pub | Vidéos (version par défaut en premier) | Langues ciblées dans Meta | Pays |
|---|---|---|---|
| 1 (mise en avant) | en, fr, de, it, es, pt | anglais, français, allemand, italien, espagnol, portugais, néerlandais | Allemagne, Autriche, Belgique, Espagne, France, Irlande, Italie, Liechtenstein, Luxembourg, Malte, Monaco, Pays-Bas, Portugal, Royaume-Uni, Suisse (15) |
| 2 | sk, cs, hr, sl, ro, nb, ka | slovaque, tchèque, croate, slovène, roumain, norvégien (bokmål et nynorsk), géorgien | Slovaquie, Tchéquie, Croatie, Slovénie, Roumanie, Norvège, Géorgie (7) |
| 3 | en, fi, da, sv | anglais, finnois, danois, suédois | Bulgarie, Chypre, Danemark, Estonie, Finlande, Grèce, Hongrie, Islande, Lettonie, Lituanie, Norvège, Pologne, Suède (13) |

Les néerlandophones (Pays-Bas, Belgique) voient la version anglaise. La Norvège est dans les pubs 2 (norvégien) et 3 (anglais).

Meta montre à chacun la version dans la langue de son Facebook / Instagram, et la version anglaise aux autres.

**Paiement au 2026-12-02** (`GET /api/checkout/config`) : la carte (Mollie) n'est pas encore active, le virement n'est ouvert que
pour BE, CH, DE, FR, GB, LT, LU, LV, MC, NL, PL, RO. Les vidéos `out/glaciora-<langue>.mp4` et les textes ci-dessous annoncent
le paiement par carte (et le virement pour fr, de, ro) : **à diffuser seulement quand la carte est active sur le site**.
En attendant, `out/sans-paiement/` contient les versions sans mention du paiement, dont la 3e ligne parle du suivi de commande
(les 16 langues, rendues avec `SANS_PAIEMENT=1 node scripts/render.mjs <langues…>`), et le texte principal se publie sans sa
dernière ligne ✓. Copies prêtes à importer : `~/Desktop/GLACIORA-pubs-noel/avec-carte/` et `sans-paiement/`.

**Géorgie** : ouverte à la livraison par la migration `20261202120000_shipping_georgia` (zone « Géorgie », 39,89 €, grille
Colissimo International 2026, même zone que la Norvège), appliquée au prochain déploiement de l'API. Paiement par carte
seulement (aucun virement depuis la Géorgie) : la version géorgienne avec paiement dit « ბარათით გადახდა » (paiement par carte).
Les vidéos disent « 33 pays » ; avec la Géorgie la boutique livre 34 pays.

## Anglais (en)

**Lien** : https://www.glaciora.online/en/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-en

**Titre** : Christmas gift ideas: skiing and ice hockey

**Description** : See the gift ideas

**Texte principal** :

```
Christmas 2026 · Gifts for the snow and for the ice.

For a skier, a hockey player or a child just starting out: gift ideas at every price, from the leading ski and hockey brands.

✓ Delivery to 33 European countries
✓ Personal advice on WhatsApp
✓ Card payment
```

## Français (fr)

**Lien** : https://www.glaciora.online/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-fr

**Titre** : Idées cadeaux de Noël : ski et hockey sur glace

**Description** : Voir les idées cadeaux

**Texte principal** :

```
Noël 2026 · Des cadeaux pour la neige et pour la glace.

Pour un skieur, un hockeyeur ou un enfant qui débute : des idées cadeaux à tous les prix, parmi les grandes marques du ski et du hockey.

✓ Livraison dans 33 pays d’Europe
✓ Conseils personnalisés sur WhatsApp
✓ Carte bancaire / Virement bancaire
```

## Allemand (de)

**Lien** : https://www.glaciora.online/de/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-de

**Titre** : Geschenkideen zu Weihnachten: Ski und Eishockey

**Description** : Geschenkideen ansehen

**Texte principal** :

```
Weihnachten 2026 · Geschenke für den Schnee und fürs Eis.

Für Skifahrer, Eishockeyspieler oder Kinder, die gerade anfangen: Geschenkideen für jedes Budget, von den großen Ski- und Hockeymarken.

✓ Lieferung in 33 Länder Europas
✓ Persönliche Beratung per WhatsApp
✓ Kreditkarte / Banküberweisung
```

## Italien (it)

**Lien** : https://www.glaciora.online/it/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-it

**Titre** : Idee regalo di Natale: sci e hockey su ghiaccio

**Description** : Scopri le idee regalo

**Texte principal** :

```
Natale 2026 · Regali per la neve e per il ghiaccio.

Per uno sciatore, un giocatore di hockey o un bambino alle prime armi: idee regalo per tutte le tasche, dai grandi marchi dello sci e dell’hockey.

✓ Consegna in 33 paesi europei
✓ Consigli personalizzati su WhatsApp
✓ Pagamento con carta
```

## Slovaque (sk)

**Lien** : https://www.glaciora.online/sk/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-sk

**Titre** : Tipy na vianočné darčeky: lyžovanie a ľadový hokej

**Description** : Pozrieť tipy na darčeky

**Texte principal** :

```
Vianoce 2026 · Darčeky na sneh aj na ľad.

Pre lyžiara, hokejistu alebo dieťa, ktoré len začína: tipy na darčeky v každej cenovej kategórii od popredných lyžiarskych a hokejových značiek.

✓ Doručenie do 33 krajín Európy
✓ Osobné poradenstvo cez WhatsApp
✓ Platba kartou
```

## Tchèque (cs)

**Lien** : https://www.glaciora.online/cs/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-cs

**Titre** : Tipy na vánoční dárky: lyžování a lední hokej

**Description** : Zobrazit tipy na dárky

**Texte principal** :

```
Vánoce 2026 · Dárky na sníh i na led.

Pro lyžaře, hokejistu nebo dítě, které teprve začíná: tipy na dárky v každé cenové kategorii od předních lyžařských a hokejových značek.

✓ Doručení do 33 zemí Evropy
✓ Osobní poradenství přes WhatsApp
✓ Platba kartou
```

## Croate (hr)

**Lien** : https://www.glaciora.online/hr/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-hr

**Titre** : Ideje za božićne poklone: skijanje i hokej na ledu

**Description** : Pogledajte ideje za poklone

**Texte principal** :

```
Božić 2026 · Pokloni za snijeg i za led.

Za skijaša, hokejaša ili dijete koje tek počinje: ideje za poklone za svaki budžet, od vodećih skijaških i hokejaških marki.

✓ Dostava u 33 europske zemlje
✓ Osobno savjetovanje na WhatsAppu
✓ Plaćanje karticom
```

## Slovène (sl)

**Lien** : https://www.glaciora.online/sl/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-sl

**Titre** : Ideje za božična darila: smučanje in hokej na ledu

**Description** : Oglejte si ideje za darila

**Texte principal** :

```
Božič 2026 · Darila za sneg in za led.

Za smučarja, hokejista ali otroka, ki šele začenja: ideje za darila za vsak proračun, od vodilnih smučarskih in hokejskih znamk.

✓ Dostava v 33 evropskih držav
✓ Osebno svetovanje prek WhatsAppa
✓ Plačilo s kartico
```

## Roumain (ro)

**Lien** : https://www.glaciora.online/ro/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-ro

**Titre** : Idei de cadouri de Crăciun: schi și hochei pe gheață

**Description** : Vezi ideile de cadouri

**Texte principal** :

```
Crăciun 2026 · Cadouri pentru zăpadă și pentru gheață.

Pentru un schior, un jucător de hochei sau un copil la început de drum: idei de cadouri pentru orice buget, de la mărcile de top de schi și hochei.

✓ Livrare în 33 de țări din Europa
✓ Consultanță personalizată pe WhatsApp
✓ Card bancar / Transfer bancar
```

## Finnois (fi)

**Lien** : https://www.glaciora.online/fi/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-fi

**Titre** : Joululahjaideoita: laskettelu ja jääkiekko

**Description** : Katso lahjaideat

**Texte principal** :

```
Joulu 2026 · Lahjoja lumelle ja jäälle.

Laskettelijalle, jääkiekkoilijalle tai lapselle, joka vasta aloittaa: lahjaideoita joka budjettiin johtavilta laskettelu- ja jääkiekkomerkeiltä.

✓ Toimitus 33 Euroopan maahan
✓ Henkilökohtaista neuvontaa WhatsAppissa
✓ Korttimaksu
```

## Danois (da)

**Lien** : https://www.glaciora.online/da/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-da

**Titre** : Julegaveideer: ski og ishockey

**Description** : Se gaveideerne

**Texte principal** :

```
Jul 2026 · Gaver til sneen og til isen.

Til en skiløber, en hockeyspiller eller et barn, der lige er begyndt: gaveideer til ethvert budget fra de førende ski- og hockeymærker.

✓ Levering til 33 lande i Europa
✓ Personlig rådgivning på WhatsApp
✓ Kortbetaling
```

## Suédois (sv)

**Lien** : https://www.glaciora.online/sv/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-sv

**Titre** : Julklappstips: skidor och ishockey

**Description** : Se julklappstipsen

**Texte principal** :

```
Jul 2026 · Julklappar för snön och för isen.

För en skidåkare, en hockeyspelare eller ett barn som precis har börjat: julklappstips för alla budgetar, från de ledande skid- och hockeymärkena.

✓ Leverans till 33 länder i Europa
✓ Personlig rådgivning via WhatsApp
✓ Kortbetalning
```

## Espagnol (es)

**Lien** : https://www.glaciora.online/es/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-es

**Titre** : Ideas de regalo de Navidad: esquí y hockey sobre hielo

**Description** : Ver las ideas de regalo

**Texte principal** :

```
Navidad 2026 · Regalos para la nieve y para el hielo.

Para un esquiador, un jugador de hockey o un niño que empieza: ideas de regalo para todos los bolsillos, de las grandes marcas de esquí y hockey.

✓ Envío a 33 países de Europa
✓ Asesoramiento personalizado por WhatsApp
✓ Pago con tarjeta
```

## Portugais (pt)

**Lien** : https://www.glaciora.online/pt/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-pt

**Titre** : Ideias de presentes de Natal: esqui e hóquei no gelo

**Description** : Ver as ideias de presentes

**Texte principal** :

```
Natal 2026 · Presentes para a neve e para o gelo.

Para um esquiador, um jogador de hóquei ou uma criança que está a começar: ideias de presentes para todos os orçamentos, das grandes marcas de esqui e hóquei.

✓ Entrega em 33 países da Europa
✓ Aconselhamento personalizado no WhatsApp
✓ Pagamento com cartão
```

## Norvégien (nb)

**Lien** : https://www.glaciora.online/nb/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-nb

**Titre** : Julegaveideer: ski og ishockey

**Description** : Se gaveideene

**Texte principal** :

```
Jul 2026 · Gaver til snøen og til isen.

Til en skiløper, en hockeyspiller eller et barn som akkurat har begynt: gaveideer for ethvert budsjett, fra de ledende ski- og hockeymerkene.

✓ Levering til 33 land i Europa
✓ Personlig rådgivning på WhatsApp
✓ Kortbetaling
```

## Géorgien (ka)

**Lien** : https://www.glaciora.online/ka/campagne/noel?utm_source=meta&utm_medium=paid-social&utm_campaign=noel-2026-ka

**Titre** : საშობაო საჩუქრების იდეები: თხილამური და ყინულის ჰოკეი

**Description** : საჩუქრების იდეების ნახვა

**Texte principal** :

```
შობა 2026 · საჩუქრები თოვლისთვის და ყინულისთვის.

მოთხილამურისთვის, ჰოკეისტისთვის ან ბავშვისთვის, რომელიც ახლა იწყებს: საჩუქრების იდეები ნებისმიერი ბიუჯეტისთვის, თხილამურისა და ჰოკეის წამყვანი ბრენდებისგან.

✓ მიწოდება ევროპის 33 ქვეყანაში
✓ პერსონალური კონსულტაცია WhatsApp-ზე
✓ ბარათით გადახდა
```

# Base scientifique d'Epilepsia

Cette synthèse documente les choix faits dans [js/data.js](js/data.js) : quels symptômes sont reliés à quelles zones, avec quel niveau de preuve, et quelles simplifications ont été faites pour la vulgarisation.

## 1. Cadre général

**Définition.** Une crise épileptique est une manifestation transitoire due à une activité neuronale excessive et synchrone. Les symptômes dépendent de la région où naît la décharge (la *zone symptomatogène*) et des régions qu'elle recrute ensuite.

**Classification utilisée.** L'interface suit la logique de l'ILAE :
- Fisher et al., 2017 : crise **focale** ou **généralisée** ; pour les focales, conscience **préservée** ou **altérée**, début **moteur** ou **non moteur**, évolution possible vers une crise **tonico-clonique bilatérale**.
- Beniczky et al., 2025 (*Epilepsia* 66:1804-1823) : mise à jour qui garde ce cadre (4 classes, 21 types). Elle regroupe les crises généralisées en absences, tonico-cloniques et « autres » (myocloniques, atoniques, etc.), et décrit les crises focales par la chronologie de leurs signes.
- Le glossaire sémiologique de l'ILAE (Beniczky et al., 2022) définit chaque signe et donne sa valeur localisatrice ou latéralisatrice.

**Principe pédagogique central.** Une décharge produit des symptômes **positifs** (la zone « joue » sa fonction : lumière, son, secousse, peur) ou **négatifs** (la zone saturée ne fonctionne plus : aphasie, cécité). Ce principe vient des travaux de stimulation corticale de Penfield (Penfield & Rasmussen, 1950 ; Penfield & Jasper, 1954 ; Penfield & Perot, 1963) et de l'observation clinique de Jackson (1870).

**Limites rappelées par la littérature** (Tufenkjian & Lüders, 2012) :
- les signes précoces localisent mieux que les signes tardifs, qui reflètent la propagation ;
- une zone « muette » peut déclencher une crise dont les premiers signes viennent d'une zone voisine ;
- dans les séries chirurgicales, la sémiologie seule latéralise correctement dans ~74 % des cas et localise dans ~77 %.

## 2. Table zones → symptômes

Fréquence : **T** = typique, **P** = possible, **R** = rare. Latéralité : *dom* = hémisphère dominant pour le langage (gauche chez ~95 % des droitiers).

### Lobe frontal
| Zone | Symptômes | Fréq. | Sources |
|---|---|---|---|
| Préfrontal (orbito-/ventro-médian, dorsolatéral) | Agitation hypermotrice (pédalage, balancement, cris), souvent nocturne et brève | T | Bonini 2014 ; Rheims 2008 |
| | Mimique de terreur | P | Bonini 2014 |
| | Pensée forcée | R | Penfield & Jasper 1954 |
| Prémoteur / champ oculomoteur frontal | Version forcée tête + yeux **controlatérale** | T | Wyllie 1986 ; Loddenkemper & Kotagal 2005 |
| | Raidissement tonique du bras controlatéral | P | Bonini 2014 |
| Aire motrice supplémentaire | Posture asymétrique « de l'escrimeur » (bras controlatéral tendu) | T | Morris 1988 |
| | Conscience préservée malgré une posture bilatérale | T | Morris 1988 |
| | Vocalisation / arrêt de la parole | P | Morris 1988 |
| | Rire déclenché par stimulation | R | Fried 1998 |
| Cortex moteur primaire | Clonies controlatérales (visage, main) | T | Jackson 1870 ; Penfield & Rasmussen 1950 |
| | Marche jacksonienne | P | Jackson 1870 |
| | *Post-critique* : paralysie de Todd | — | Gallmetzer 2004 |
| Opercule frontal / Broca | Arrêt de la parole (*dom*) | T | Gabr 1989 ; glossaire ILAE 2022 |
| | Hypersalivation, mâchonnement | P | Isnard 2004 |

### Lobe pariétal
| Zone | Symptômes | Fréq. | Sources |
|---|---|---|---|
| Somatosensoriel | Paresthésies controlatérales, marche sensitive | T | Salanova 1995 |
| Pariétal postérieur | Distorsion de l'image du corps, asomatognosie (non dominant) | P | Salanova 1995 |
| | Vertige | P | Salanova 1995 |
| | Métamorphopsies | R | Salanova 1995 |
| Jonction temporo-pariétale | Sortie du corps / autoscopie (surtout à droite) | T | Blanke 2002 (*Nature*) ; Blanke 2004 (*Brain*) |
| | Illusions vestibulaires (flottement) | P | Blanke 2004 |

### Lobe temporal
| Zone | Symptômes | Fréq. | Sources |
|---|---|---|---|
| Cortex auditif (Heschl, T1) | Hallucinations auditives élémentaires (cortex primaire) | T | Penfield & Perot 1963 ; Florindo 2006 |
| | Musique, voix (cortex associatif) | P | Penfield & Perot 1963 |
| | Illusions auditives | R | Florindo 2006 |
| Néocortex temporal latéral | Phénomènes expérientiels (souvenirs revécus) | P | Penfield & Perot 1963 ; Gloor 1982 |
| | Hallucinations visuelles complexes (jonction temporo-occipitale) | R | Penfield & Perot 1963 |
| | Aphasie ictale (*dom*) | T | Gabr 1989 |
| | Parole ictale préservée (non dominant) | P | Gabr 1989 |
| | **Chant ictal** (non dominant) | R | Doherty 2002 ; Meierkord & Shorvon 1991 |
| | Crachats, vomissements (non dominant) | R | Kramer 1988 ; Loddenkemper & Kotagal 2005 |
| Hippocampe & cortex rhinal | Déjà-vu / jamais-vu | T | Bartolomei 2004 ; Gloor 1982 |
| | Sensation épigastrique ascendante | T | Henkel 2002 ; Blair 2012 |
| | Rupture de contact, regard fixe (altère la conscience) | T | Blair 2012 ; Blumenfeld 2012 |
| | Automatismes oro-alimentaires | T | Blair 2012 |
| | Automatismes manuels ipsilatéraux + dystonie controlatérale | T | Kotagal 1989 |
| Amygdale | Peur ictale | T | Biraben 2001 ; Gloor 1982 |
| | Odeur désagréable (crise « uncinée ») | P | Chen 2003 |
| | Signes végétatifs (pâleur, tachycardie, mydriase) | T | Blair 2012 |

### Lobe occipital
| Zone | Symptômes | Fréq. | Sources |
|---|---|---|---|
| Cortex visuel | Hallucinations élémentaires colorées dans l'hémichamp controlatéral | T | Panayiotopoulos 1999 ; Taylor 2003 |
| | Cécité ictale | P | Taylor 2003 |
| | Clignements, déviation des yeux, nystagmus | P | Taylor 2003 |
| | Céphalée (diagnostic différentiel avec la migraine) | P | Panayiotopoulos 1999 |

### Insula et structures profondes
| Zone | Symptômes | Fréq. | Sources |
|---|---|---|---|
| Insula / opercule | Goût anormal | T | Isnard 2004 |
| | Constriction laryngée, sensation d'étouffement | T | Isnard 2004 |
| | Paresthésies chaudes ou douloureuses | P | Isnard 2004 |
| | Signes végétatifs | P | Isnard 2004 |
| | **Extase** (insula antérieure dorsale) | R | Picard & Kurth 2014 ; Gschwind & Picard 2016 |
| Cingulaire | Agitation avec mimique de peur | T | Bonini 2014 |
| | Rire sans joie | R | Glossaire ILAE 2022 |
| Hypothalamus | Crise **gélastique** (rire immotivé), hamartome hypothalamique | T | Kerrigan 2005 ; Berkovic 2003 |
| | Crise dacrystique (pleurs) | R | Luciano 1993 |

### Crises généralisées
| Type | Signes | Sources |
|---|---|---|
| Absence typique | Arrêt brutal 5-15 s, regard vide, clignements, reprise immédiate ; pointes-ondes à 3 Hz, réseau thalamo-cortical | ILAE 2025 ; Blumenfeld 2005 |
| Tonico-clonique | Perte de conscience, cri, chute, phase tonique puis clonique, post-critique prolongé | ILAE 2025 ; glossaire 2022 ; Blumenfeld 2012 |
| Myoclonique | Secousses brèves bilatérales, conscience préservée | ILAE 2017/2025 |
| Atonique | Perte brutale du tonus, chute | ILAE 2017/2025 |

### Signes post-critiques latéralisateurs
- Paralysie de Todd → cortex moteur controlatéral (Gallmetzer 2004).
- Aphasie post-critique → hémisphère dominant (Gabr 1989).
- Essuyage du nez post-critique avec la main ipsilatérale → crise temporale (Loddenkemper & Kotagal 2005).

## 3. Points encore débattus (signalés dans l'interface)

- **Aura gustative** : surtout insulo-operculaire, mais aussi décrite en temporal mésial et dans l'opercule pariétal. Les études de stimulation suggèrent un gradient antéro-postérieur dans l'insula.
- **Extase** : la localisation dans l'insula antérieure dorsale (Picard) repose sur peu de patients. Il pourrait s'agir d'une zone de propagation plutôt que de départ.
- **Chant ictal** : observé surtout dans des crises temporales droites, mais aussi frontales gauches ou de l'aire motrice supplémentaire. C'est un phénomène rare, connu par des séries de cas.
- **Sortie du corps** : forte association avec la jonction temporo-pariétale droite, mais elle est aussi rapportée dans des épilepsies temporales sans atteinte pariétale.

## 4. Simplifications assumées dans le simulateur

1. **Découpage en 16 zones** au lieu de réseaux. En réalité, une crise touche souvent un réseau (par exemple le réseau limbique temporal) plutôt qu'une aire isolée.
2. **Hippocampe et cortex rhinal fusionnés.** Le déjà-vu dépend surtout du cortex rhinal (Bartolomei 2004).
3. **La propagation est déterministe** et suit un graphe de voisinage simplifié (`NEIGHBORS` dans `data.js`), avec un passage à l'autre hémisphère par le corps calleux au bout de quelques étapes. Les vraies voies de propagation varient d'une personne à l'autre.
4. **Règle de conscience** : elle est altérée si un symptôme marqué « altère la conscience » est actif, si les deux hémisphères sont touchés ou si au moins 7 zones le sont. C'est une approximation de l'hypothèse du « réseau de la conscience » de Blumenfeld (2012).
5. **Seuls les signes typiques sont joués par défaut.** Une vraie crise n'exprime qu'une partie des signes possibles.
6. **EEG schématique**, pour illustrer la différence entre décharge focale, pointes-ondes à 3 Hz et activité tonico-clonique.

## 5. Références

Voir la liste complète, avec liens PubMed, en bas de la page web. Elle est générée depuis l'objet `REFS` de [js/data.js](js/data.js).

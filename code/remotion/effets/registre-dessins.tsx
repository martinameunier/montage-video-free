// Fichier généré par scripts/generer-registre-effets.ts : ne pas modifier à la main.
// Pour ajouter un effet, crée un dossier remotion/effets/<identifiant>/ avec fiche.ts et dessin.tsx.
import type { Dessin } from './dessin-types.ts';
import { dessin as aberration_chromatique } from './aberration-chromatique/dessin.tsx';
import { dessin as appel_commentaire } from './appel-commentaire/dessin.tsx';
import { dessin as assombrir } from './assombrir/dessin.tsx';
import { dessin as balancement } from './balancement/dessin.tsx';
import { dessin as balayage } from './balayage/dessin.tsx';
import { dessin as bandes_cinema } from './bandes-cinema/dessin.tsx';
import { dessin as barre } from './barre/dessin.tsx';
import { dessin as barre_progression } from './barre-progression/dessin.tsx';
import { dessin as battement_de_coeur } from './battement-de-coeur/dessin.tsx';
import { dessin as boite_dialogue_jeu } from './boite-dialogue-jeu/dessin.tsx';
import { dessin as bokeh } from './bokeh/dessin.tsx';
import { dessin as boutons_oui_non } from './boutons-oui-non/dessin.tsx';
import { dessin as braises } from './braises/dessin.tsx';
import { dessin as brouillard } from './brouillard/dessin.tsx';
import { dessin as bulle_dialogue } from './bulle-dialogue/dessin.tsx';
import { dessin as cadre_polaroid } from './cadre-polaroid/dessin.tsx';
import { dessin as carte_papier } from './carte-papier/dessin.tsx';
import { dessin as carton_episode } from './carton-episode/dessin.tsx';
import { dessin as cercle_dessine } from './cercle-dessine/dessin.tsx';
import { dessin as cercle_revelation } from './cercle-revelation/dessin.tsx';
import { dessin as clignotement } from './clignotement/dessin.tsx';
import { dessin as coeurs } from './coeurs/dessin.tsx';
import { dessin as compte_a_rebours } from './compte-a-rebours/dessin.tsx';
import { dessin as confettis } from './confettis/dessin.tsx';
import { dessin as contour_autocollant } from './contour-autocollant/dessin.tsx';
import { dessin as conversation } from './conversation/dessin.tsx';
import { dessin as couleurs } from './couleurs/dessin.tsx';
import { dessin as derive } from './derive/dessin.tsx';
import { dessin as duotone } from './duotone/dessin.tsx';
import { dessin as eclairs } from './eclairs/dessin.tsx';
import { dessin as ecran_partage } from './ecran-partage/dessin.tsx';
import { dessin as elastique } from './elastique/dessin.tsx';
import { dessin as etincelles } from './etincelles/dessin.tsx';
import { dessin as etiquette_ia } from './etiquette-ia/dessin.tsx';
import { dessin as explosion } from './explosion/dessin.tsx';
import { dessin as fiche_personnage } from './fiche-personnage/dessin.tsx';
import { dessin as flash } from './flash/dessin.tsx';
import { dessin as fleche } from './fleche/dessin.tsx';
import { dessin as flottement } from './flottement/dessin.tsx';
import { dessin as flou } from './flou/dessin.tsx';
import { dessin as flou_vers_net } from './flou-vers-net/dessin.tsx';
import { dessin as fondu } from './fondu/dessin.tsx';
import { dessin as fuite_de_lumiere } from './fuite-de-lumiere/dessin.tsx';
import { dessin as glisser } from './glisser/dessin.tsx';
import { dessin as glitch } from './glitch/dessin.tsx';
import { dessin as glitch_ecran } from './glitch-ecran/dessin.tsx';
import { dessin as grain_film } from './grain-film/dessin.tsx';
import { dessin as inversion } from './inversion/dessin.tsx';
import { dessin as ken_burns } from './ken-burns/dessin.tsx';
import { dessin as lignes_crt } from './lignes-crt/dessin.tsx';
import { dessin as lignes_de_vitesse } from './lignes-de-vitesse/dessin.tsx';
import { dessin as lueur } from './lueur/dessin.tsx';
import { dessin as machine_a_ecrire } from './machine-a-ecrire/dessin.tsx';
import { dessin as mot_par_mot } from './mot-par-mot/dessin.tsx';
import { dessin as neige } from './neige/dessin.tsx';
import { dessin as neon } from './neon/dessin.tsx';
import { dessin as noir_et_blanc } from './noir-et-blanc/dessin.tsx';
import { dessin as notification } from './notification/dessin.tsx';
import { dessin as ombre_portee } from './ombre-portee/dessin.tsx';
import { dessin as onomatopee } from './onomatopee/dessin.tsx';
import { dessin as petales } from './petales/dessin.tsx';
import { dessin as pixeliser } from './pixeliser/dessin.tsx';
import { dessin as pluie } from './pluie/dessin.tsx';
import { dessin as pop } from './pop/dessin.tsx';
import { dessin as projecteur } from './projecteur/dessin.tsx';
import { dessin as pulsation } from './pulsation/dessin.tsx';
import { dessin as rayons_lumineux } from './rayons-lumineux/dessin.tsx';
import { dessin as retourner } from './retourner/dessin.tsx';
import { dessin as rotation_continue } from './rotation-continue/dessin.tsx';
import { dessin as secousse_camera } from './secousse-camera/dessin.tsx';
import { dessin as sepia } from './sepia/dessin.tsx';
import { dessin as sondage } from './sondage/dessin.tsx';
import { dessin as soulignement } from './soulignement/dessin.tsx';
import { dessin as sous_titres_karaoke } from './sous-titres-karaoke/dessin.tsx';
import { dessin as tampon } from './tampon/dessin.tsx';
import { dessin as tampon_encreur } from './tampon-encreur/dessin.tsx';
import { dessin as teinte } from './teinte/dessin.tsx';
import { dessin as tomber_rebondir } from './tomber-rebondir/dessin.tsx';
import { dessin as tourbillon } from './tourbillon/dessin.tsx';
import { dessin as traits_de_vitesse } from './traits-de-vitesse/dessin.tsx';
import { dessin as trame_manga } from './trame-manga/dessin.tsx';
import { dessin as transition_balayage } from './transition-balayage/dessin.tsx';
import { dessin as transition_encre } from './transition-encre/dessin.tsx';
import { dessin as transition_flash } from './transition-flash/dessin.tsx';
import { dessin as transition_fondu_noir } from './transition-fondu-noir/dessin.tsx';
import { dessin as transition_glitch } from './transition-glitch/dessin.tsx';
import { dessin as transition_iris } from './transition-iris/dessin.tsx';
import { dessin as transition_pixels } from './transition-pixels/dessin.tsx';
import { dessin as transition_rideau } from './transition-rideau/dessin.tsx';
import { dessin as transition_vitesse } from './transition-vitesse/dessin.tsx';
import { dessin as travelling } from './travelling/dessin.tsx';
import { dessin as tremblement } from './tremblement/dessin.tsx';
import { dessin as vignette } from './vignette/dessin.tsx';
import { dessin as zoom } from './zoom/dessin.tsx';
import { dessin as zoom_camera } from './zoom-camera/dessin.tsx';

/** Les dessins d'effets, rangés par identifiant. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DESSINS: Record<string, Dessin<any>> = {
  'aberration-chromatique': aberration_chromatique,
  'appel-commentaire': appel_commentaire,
  'assombrir': assombrir,
  'balancement': balancement,
  'balayage': balayage,
  'bandes-cinema': bandes_cinema,
  'barre': barre,
  'barre-progression': barre_progression,
  'battement-de-coeur': battement_de_coeur,
  'boite-dialogue-jeu': boite_dialogue_jeu,
  'bokeh': bokeh,
  'boutons-oui-non': boutons_oui_non,
  'braises': braises,
  'brouillard': brouillard,
  'bulle-dialogue': bulle_dialogue,
  'cadre-polaroid': cadre_polaroid,
  'carte-papier': carte_papier,
  'carton-episode': carton_episode,
  'cercle-dessine': cercle_dessine,
  'cercle-revelation': cercle_revelation,
  'clignotement': clignotement,
  'coeurs': coeurs,
  'compte-a-rebours': compte_a_rebours,
  'confettis': confettis,
  'contour-autocollant': contour_autocollant,
  'conversation': conversation,
  'couleurs': couleurs,
  'derive': derive,
  'duotone': duotone,
  'eclairs': eclairs,
  'ecran-partage': ecran_partage,
  'elastique': elastique,
  'etincelles': etincelles,
  'etiquette-ia': etiquette_ia,
  'explosion': explosion,
  'fiche-personnage': fiche_personnage,
  'flash': flash,
  'fleche': fleche,
  'flottement': flottement,
  'flou': flou,
  'flou-vers-net': flou_vers_net,
  'fondu': fondu,
  'fuite-de-lumiere': fuite_de_lumiere,
  'glisser': glisser,
  'glitch': glitch,
  'glitch-ecran': glitch_ecran,
  'grain-film': grain_film,
  'inversion': inversion,
  'ken-burns': ken_burns,
  'lignes-crt': lignes_crt,
  'lignes-de-vitesse': lignes_de_vitesse,
  'lueur': lueur,
  'machine-a-ecrire': machine_a_ecrire,
  'mot-par-mot': mot_par_mot,
  'neige': neige,
  'neon': neon,
  'noir-et-blanc': noir_et_blanc,
  'notification': notification,
  'ombre-portee': ombre_portee,
  'onomatopee': onomatopee,
  'petales': petales,
  'pixeliser': pixeliser,
  'pluie': pluie,
  'pop': pop,
  'projecteur': projecteur,
  'pulsation': pulsation,
  'rayons-lumineux': rayons_lumineux,
  'retourner': retourner,
  'rotation-continue': rotation_continue,
  'secousse-camera': secousse_camera,
  'sepia': sepia,
  'sondage': sondage,
  'soulignement': soulignement,
  'sous-titres-karaoke': sous_titres_karaoke,
  'tampon': tampon,
  'tampon-encreur': tampon_encreur,
  'teinte': teinte,
  'tomber-rebondir': tomber_rebondir,
  'tourbillon': tourbillon,
  'traits-de-vitesse': traits_de_vitesse,
  'trame-manga': trame_manga,
  'transition-balayage': transition_balayage,
  'transition-encre': transition_encre,
  'transition-flash': transition_flash,
  'transition-fondu-noir': transition_fondu_noir,
  'transition-glitch': transition_glitch,
  'transition-iris': transition_iris,
  'transition-pixels': transition_pixels,
  'transition-rideau': transition_rideau,
  'transition-vitesse': transition_vitesse,
  'travelling': travelling,
  'tremblement': tremblement,
  'vignette': vignette,
  'zoom': zoom,
  'zoom-camera': zoom_camera,
};

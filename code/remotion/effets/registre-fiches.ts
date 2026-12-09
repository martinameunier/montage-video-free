// Fichier généré par scripts/generer-registre-effets.ts : ne pas modifier à la main.
// Pour ajouter un effet, crée un dossier remotion/effets/<identifiant>/ avec fiche.ts et dessin.tsx.
import { fiche as aberration_chromatique } from './aberration-chromatique/fiche.ts';
import { fiche as appel_commentaire } from './appel-commentaire/fiche.ts';
import { fiche as assombrir } from './assombrir/fiche.ts';
import { fiche as balancement } from './balancement/fiche.ts';
import { fiche as balayage } from './balayage/fiche.ts';
import { fiche as bandes_cinema } from './bandes-cinema/fiche.ts';
import { fiche as barre } from './barre/fiche.ts';
import { fiche as barre_progression } from './barre-progression/fiche.ts';
import { fiche as battement_de_coeur } from './battement-de-coeur/fiche.ts';
import { fiche as boite_dialogue_jeu } from './boite-dialogue-jeu/fiche.ts';
import { fiche as bokeh } from './bokeh/fiche.ts';
import { fiche as boutons_oui_non } from './boutons-oui-non/fiche.ts';
import { fiche as braises } from './braises/fiche.ts';
import { fiche as brouillard } from './brouillard/fiche.ts';
import { fiche as bulle_dialogue } from './bulle-dialogue/fiche.ts';
import { fiche as cadre_polaroid } from './cadre-polaroid/fiche.ts';
import { fiche as carte_papier } from './carte-papier/fiche.ts';
import { fiche as carton_episode } from './carton-episode/fiche.ts';
import { fiche as cercle_dessine } from './cercle-dessine/fiche.ts';
import { fiche as cercle_revelation } from './cercle-revelation/fiche.ts';
import { fiche as clignotement } from './clignotement/fiche.ts';
import { fiche as coeurs } from './coeurs/fiche.ts';
import { fiche as compte_a_rebours } from './compte-a-rebours/fiche.ts';
import { fiche as confettis } from './confettis/fiche.ts';
import { fiche as contour_autocollant } from './contour-autocollant/fiche.ts';
import { fiche as conversation } from './conversation/fiche.ts';
import { fiche as couleurs } from './couleurs/fiche.ts';
import { fiche as derive } from './derive/fiche.ts';
import { fiche as duotone } from './duotone/fiche.ts';
import { fiche as eclairs } from './eclairs/fiche.ts';
import { fiche as ecran_partage } from './ecran-partage/fiche.ts';
import { fiche as elastique } from './elastique/fiche.ts';
import { fiche as etincelles } from './etincelles/fiche.ts';
import { fiche as etiquette_ia } from './etiquette-ia/fiche.ts';
import { fiche as explosion } from './explosion/fiche.ts';
import { fiche as fiche_personnage } from './fiche-personnage/fiche.ts';
import { fiche as flash } from './flash/fiche.ts';
import { fiche as fleche } from './fleche/fiche.ts';
import { fiche as flottement } from './flottement/fiche.ts';
import { fiche as flou } from './flou/fiche.ts';
import { fiche as flou_vers_net } from './flou-vers-net/fiche.ts';
import { fiche as fondu } from './fondu/fiche.ts';
import { fiche as fuite_de_lumiere } from './fuite-de-lumiere/fiche.ts';
import { fiche as glisser } from './glisser/fiche.ts';
import { fiche as glitch } from './glitch/fiche.ts';
import { fiche as glitch_ecran } from './glitch-ecran/fiche.ts';
import { fiche as grain_film } from './grain-film/fiche.ts';
import { fiche as inversion } from './inversion/fiche.ts';
import { fiche as ken_burns } from './ken-burns/fiche.ts';
import { fiche as lignes_crt } from './lignes-crt/fiche.ts';
import { fiche as lignes_de_vitesse } from './lignes-de-vitesse/fiche.ts';
import { fiche as lueur } from './lueur/fiche.ts';
import { fiche as machine_a_ecrire } from './machine-a-ecrire/fiche.ts';
import { fiche as mot_par_mot } from './mot-par-mot/fiche.ts';
import { fiche as neige } from './neige/fiche.ts';
import { fiche as neon } from './neon/fiche.ts';
import { fiche as noir_et_blanc } from './noir-et-blanc/fiche.ts';
import { fiche as notification } from './notification/fiche.ts';
import { fiche as ombre_portee } from './ombre-portee/fiche.ts';
import { fiche as onomatopee } from './onomatopee/fiche.ts';
import { fiche as petales } from './petales/fiche.ts';
import { fiche as pixeliser } from './pixeliser/fiche.ts';
import { fiche as pluie } from './pluie/fiche.ts';
import { fiche as pop } from './pop/fiche.ts';
import { fiche as projecteur } from './projecteur/fiche.ts';
import { fiche as pulsation } from './pulsation/fiche.ts';
import { fiche as rayons_lumineux } from './rayons-lumineux/fiche.ts';
import { fiche as retourner } from './retourner/fiche.ts';
import { fiche as rotation_continue } from './rotation-continue/fiche.ts';
import { fiche as secousse_camera } from './secousse-camera/fiche.ts';
import { fiche as sepia } from './sepia/fiche.ts';
import { fiche as sondage } from './sondage/fiche.ts';
import { fiche as soulignement } from './soulignement/fiche.ts';
import { fiche as sous_titres_karaoke } from './sous-titres-karaoke/fiche.ts';
import { fiche as tampon } from './tampon/fiche.ts';
import { fiche as tampon_encreur } from './tampon-encreur/fiche.ts';
import { fiche as teinte } from './teinte/fiche.ts';
import { fiche as tomber_rebondir } from './tomber-rebondir/fiche.ts';
import { fiche as tourbillon } from './tourbillon/fiche.ts';
import { fiche as traits_de_vitesse } from './traits-de-vitesse/fiche.ts';
import { fiche as trame_manga } from './trame-manga/fiche.ts';
import { fiche as transition_balayage } from './transition-balayage/fiche.ts';
import { fiche as transition_encre } from './transition-encre/fiche.ts';
import { fiche as transition_flash } from './transition-flash/fiche.ts';
import { fiche as transition_fondu_noir } from './transition-fondu-noir/fiche.ts';
import { fiche as transition_glitch } from './transition-glitch/fiche.ts';
import { fiche as transition_iris } from './transition-iris/fiche.ts';
import { fiche as transition_pixels } from './transition-pixels/fiche.ts';
import { fiche as transition_rideau } from './transition-rideau/fiche.ts';
import { fiche as transition_vitesse } from './transition-vitesse/fiche.ts';
import { fiche as travelling } from './travelling/fiche.ts';
import { fiche as tremblement } from './tremblement/fiche.ts';
import { fiche as vignette } from './vignette/fiche.ts';
import { fiche as zoom } from './zoom/fiche.ts';
import { fiche as zoom_camera } from './zoom-camera/fiche.ts';

/** Toutes les fiches d'effets, par ordre alphabétique d'identifiant. */
export const FICHES = [
  aberration_chromatique,
  appel_commentaire,
  assombrir,
  balancement,
  balayage,
  bandes_cinema,
  barre,
  barre_progression,
  battement_de_coeur,
  boite_dialogue_jeu,
  bokeh,
  boutons_oui_non,
  braises,
  brouillard,
  bulle_dialogue,
  cadre_polaroid,
  carte_papier,
  carton_episode,
  cercle_dessine,
  cercle_revelation,
  clignotement,
  coeurs,
  compte_a_rebours,
  confettis,
  contour_autocollant,
  conversation,
  couleurs,
  derive,
  duotone,
  eclairs,
  ecran_partage,
  elastique,
  etincelles,
  etiquette_ia,
  explosion,
  fiche_personnage,
  flash,
  fleche,
  flottement,
  flou,
  flou_vers_net,
  fondu,
  fuite_de_lumiere,
  glisser,
  glitch,
  glitch_ecran,
  grain_film,
  inversion,
  ken_burns,
  lignes_crt,
  lignes_de_vitesse,
  lueur,
  machine_a_ecrire,
  mot_par_mot,
  neige,
  neon,
  noir_et_blanc,
  notification,
  ombre_portee,
  onomatopee,
  petales,
  pixeliser,
  pluie,
  pop,
  projecteur,
  pulsation,
  rayons_lumineux,
  retourner,
  rotation_continue,
  secousse_camera,
  sepia,
  sondage,
  soulignement,
  sous_titres_karaoke,
  tampon,
  tampon_encreur,
  teinte,
  tomber_rebondir,
  tourbillon,
  traits_de_vitesse,
  trame_manga,
  transition_balayage,
  transition_encre,
  transition_flash,
  transition_fondu_noir,
  transition_glitch,
  transition_iris,
  transition_pixels,
  transition_rideau,
  transition_vitesse,
  travelling,
  tremblement,
  vignette,
  zoom,
  zoom_camera,
];

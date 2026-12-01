import type { Gift, GiftType } from "../types";

const gift = (
  day: number,
  title: string,
  description: string,
  type: GiftType,
  special = false,
): Gift => ({
  id: day,
  day,
  title,
  description,
  type,
  special,
  image: `assets/gifts/gift-${String(day).padStart(2, "0")}.webp`,
});

export const gifts: readonly Gift[] = [
  gift(
    1,
    "Une photo rien que pour toi",
    "Une image choisie avec tendresse, à découvrir au moment où tu auras envie de penser à nous.",
    "remote",
  ),
  gift(
    2,
    "Un bisou à l’endroit de ton choix",
    "Un bon pour un baiser tendre ou audacieux, à l’endroit que tu choisiras, quand l’envie sera partagée.",
    "in-person",
  ),
  gift(
    3,
    "Un message vocal très coquin",
    "Quelques mots murmurés rien que pour toi, à écouter au moment qui te plaira.",
    "remote",
  ),
  gift(
    4,
    "Une danse privée",
    "Une parenthèse dansée, rien que pour tes yeux, à partager lorsque nous choisirons le moment.",
    "in-person",
  ),
  gift(
    5,
    "Une photo mystérieuse",
    "Un détail, une lumière, un indice… une image à laisser deviner avant de révéler son secret.",
    "remote",
  ),
  gift(
    6,
    "Une soirée pleine de surprises",
    "Une soirée imaginée pour nous, dont chaque étape se dévoilera au fil des heures.",
    "in-person",
    true,
  ),
  gift(
    7,
    "Une vidéo surprise",
    "Une petite scène préparée rien que pour toi, à lancer quand tu voudras sourire et frissonner.",
    "remote",
  ),
  gift(
    8,
    "Un réveil particulièrement coquin",
    "Un réveil doux ou espiègle, à choisir selon notre humeur et la distance qui nous sépare.",
    "both",
  ),
  gift(
    9,
    "Une lingerie de ton choix",
    "Le plaisir de choisir ensemble une pièce qui nous plaît, puis d’en réserver la découverte.",
    "both",
  ),
  gift(
    10,
    "Une confession intime",
    "Un secret tendre ou audacieux que je te confierai lorsque nous serons prêts à le partager.",
    "both",
  ),
  gift(
    11,
    "Un jeu de séduction les yeux bandés",
    "Un jeu guidé par la confiance, les mots et les sensations, avec la liberté de ralentir ou d’arrêter à tout instant.",
    "in-person",
  ),
  gift(
    12,
    "Un appel vidéo surprise",
    "Un rendez-vous complice à l’écran, préparé pour toi et lancé au moment qui nous conviendra.",
    "remote",
    true,
  ),
  gift(
    13,
    "Une invitation à me rejoindre sous la douche",
    "Une invitation à partager une parenthèse chaude et joueuse, si l’envie nous en dit à tous les deux.",
    "in-person",
  ),
  gift(
    14,
    "Une photo strictement confidentielle",
    "Une image privée, choisie et partagée uniquement si nous le souhaitons tous les deux.",
    "remote",
  ),
  gift(
    15,
    "Un dîner très suggestif",
    "Un dîner aux lumières tamisées, ponctué de petites attentions et de sous-entendus rien qu’à nous.",
    "in-person",
  ),
  gift(
    16,
    "Un jeu de vérité ou action",
    "Des questions sincères et des défis espiègles, à jouer sans pression et selon nos limites.",
    "both",
  ),
  gift(
    17,
    "Une soirée de jeu de rôle",
    "Une soirée pour inventer nos personnages et notre scénario, à notre rythme et avec nos règles.",
    "in-person",
  ),
  gift(
    18,
    "Des messages coquins toute la journée",
    "Une journée rythmée par des mots tendres, malicieux et toujours bienvenus.",
    "remote",
    true,
  ),
  gift(
    19,
    "Une surprise à mon arrivée",
    "Un accueil préparé rien que pour toi, dont je garderai le secret jusqu’à nos retrouvailles.",
    "in-person",
  ),
  gift(
    20,
    "Une séance photo privée",
    "Un moment derrière l’objectif pour jouer avec les regards, les poses et notre complicité.",
    "in-person",
  ),
  gift(
    21,
    "Un rendez-vous à l’hôtel",
    "Une escapade hors du quotidien, pensée ensemble pour savourer le temps à deux.",
    "in-person",
  ),
  gift(
    22,
    "Une soirée de gestes et de regards",
    "Une soirée où les mots se font rares et où chaque geste reste une invitation, jamais une obligation.",
    "in-person",
  ),
  gift(
    23,
    "Un souhait intime à partager",
    "Un souhait à confier, écouter et imaginer ensemble, dans le respect de nos envies.",
    "both",
  ),
  gift(
    24,
    "Une nuit de Noël rien qu’à nous",
    "Une longue parenthèse de Noël, tendre, festive et entièrement dédiée à nous deux.",
    "in-person",
    true,
  ),
];

export const giftTypeLabels: Record<GiftType, string> = {
  remote: "À distance",
  "in-person": "Ensemble",
  both: "À distance ou ensemble",
};

export function giftDateLabel(day: number): string {
  return day === 1 ? "1er décembre" : `${day} décembre`;
}

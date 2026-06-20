export const AVATARS = [
  { id: "avatar_01", label: "Avatar bleu", src: "/assets/avatars/avatar_01.svg" },
  { id: "avatar_02", label: "Avatar rose", src: "/assets/avatars/avatar_02.svg" },
  { id: "avatar_03", label: "Avatar vert", src: "/assets/avatars/avatar_03.svg" },
  { id: "avatar_04", label: "Avatar violet", src: "/assets/avatars/avatar_04.svg" },
  { id: "avatar_05", label: "Avatar orange", src: "/assets/avatars/avatar_05.svg" },
  { id: "avatar_06", label: "Avatar turquoise", src: "/assets/avatars/avatar_06.svg" },
  { id: "avatar_07", label: "Avatar rouge", src: "/assets/avatars/avatar_07.svg" },
  { id: "avatar_08", label: "Avatar ciel", src: "/assets/avatars/avatar_08.svg" }
];

export const DEFAULT_AVATAR = "avatar_01";

export function getAvatar(avatarId = DEFAULT_AVATAR) {
  return AVATARS.find((avatar) => avatar.id === avatarId) || AVATARS[0];
}

export function avatarPath(avatarId = DEFAULT_AVATAR) {
  return getAvatar(avatarId).src;
}

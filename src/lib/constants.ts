export const APP_NAME = "도파밍";
export const APP_ICON_SRC = "/icons/icon-192.png";
export const SESSION_COOKIE = "dopaming_session";
export const KAKAO_OAUTH_STATE_COOKIE = "dopaming_kakao_oauth_state";
export const GOOGLE_OAUTH_STATE_COOKIE = "dopaming_google_oauth_state";
export const ANONYMOUS_REACTION_COOKIE = "dopaming_anonymous_reactor";
export const DEMO_SAVES_COOKIE = "dopaming_demo_saves";
export const DEMO_COMMENTS_COOKIE = "dopaming_demo_comments";

export const platforms = [
  "유튜브",
  "넷플릭스",
  "티빙",
  "쿠팡플레이",
  "디즈니플러스",
  "웨이브"
] as const;

export const platformLogoMap = {
  유튜브: "/images/platforms/youtube.png",
  넷플릭스: "/images/platforms/netflix.png",
  티빙: "/images/platforms/tving.png",
  쿠팡플레이: "/images/platforms/coupang-play.png",
  디즈니플러스: "/images/platforms/disney-plus.png",
  웨이브: "/images/platforms/wavve.png",
  치지직: "/images/platforms/chzzk.png",
  "인스타/릴스": "/images/platforms/instagram-reels.png",
  틱톡: "/images/platforms/tiktok.png"
} satisfies Record<string, string>;

export function getPlatformLogoSrc(platform: string) {
  return platformLogoMap[platform as keyof typeof platformLogoMap] ?? null;
}

export const situationTags = [
  "밥 먹을 때",
  "자기 전",
  "출퇴근",
  "연인과 함께",
  "주말에 몰아보기",
  "잠깐 시간 뜰 때"
] as const;

export const dopamineTags = [
  "개웃김",
  "시간순삭",
  "몰입감",
  "뇌 빼고 보기",
  "힐링됨",
  "눈물 콧물 쏟아짐",
  "숨겨진 띵작",
  "도파민 터짐"
] as const;

export const feedSorts = [
  { value: "latest", label: "최신" },
  { value: "popular", label: "인기" },
  { value: "saved", label: "저장 많은 순" }
] as const;

export const reportReasons = [
  { value: "spoiler", label: "스포일러" },
  { value: "fake_recommendation", label: "낚시 추천" },
  { value: "ad", label: "광고/홍보" },
  { value: "abuse", label: "욕설/비방" },
  { value: "illegal_link", label: "불법 링크" },
  { value: "etc", label: "기타" }
] as const;

export const navItems = [
  { href: "/", label: "메인 페이지", icon: "Home" },
  { href: "/feed?sort=popular", label: "탐색", icon: "Search" },
  { href: "/write", label: "추천하기", icon: "PlusCircle" },
  { href: "/saved", label: "저장", icon: "Bookmark" },
  { href: "/profile", label: "프로필", icon: "UserRound" }
] as const;

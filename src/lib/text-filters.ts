const hiddenUiTextPatterns = ["명 탈출", "탈출", "시간", "10분", "1시간", "긴 영상", "예상 길이", "길이 미정"];

export function shouldHideUiText(value: string) {
  return hiddenUiTextPatterns.some((pattern) => value.includes(pattern));
}

export function visibleUiTags(tags: string[]) {
  return tags.filter((tag) => !shouldHideUiText(tag));
}

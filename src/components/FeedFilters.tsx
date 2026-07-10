"use client";

import { useRouter } from "next/navigation";
import { CustomSelect } from "@/components/CustomSelect";
import { PlatformLogo } from "@/components/PlatformLogo";
import { dopamineTags, feedSorts, platforms } from "@/lib/constants";

const sortOptions = [{ value: "", label: "전체" }, ...feedSorts];
const platformOptions = [
  { value: "", label: "플랫폼" },
  ...platforms.map((platform) => ({
    value: platform,
    label: platform,
    icon: <PlatformLogo platform={platform} size={14} />
  }))
];
const tagOptions = [{ value: "", label: "구분" }, ...dopamineTags.map((tag) => ({ value: tag, label: tag }))];

function buildFeedHref({
  sort,
  platform,
  tag
}: {
  sort: string;
  platform: string;
  tag: string;
}) {
  const params = new URLSearchParams();

  if (sort) {
    params.set("sort", sort);
  }

  if (platform) {
    params.set("platform", platform);
  }

  if (tag) {
    params.set("tag", tag);
  }

  const query = params.toString();
  return query ? `/feed?${query}` : "/feed";
}

export function FeedFilters({
  sort,
  platform,
  tag
}: {
  sort: string;
  platform: string;
  tag: string;
}) {
  const router = useRouter();

  function updateFilter(next: { sort?: string; platform?: string; tag?: string }) {
    router.push(
      buildFeedHref({
        sort: next.sort ?? sort,
        platform: next.platform ?? platform,
        tag: next.tag ?? tag
      })
    );
  }

  return (
    <section className="grid min-w-0 grid-cols-3 gap-2">
      <CustomSelect className="w-full" onChange={(value) => updateFilter({ sort: value })} options={sortOptions} tone="lime" value={sort} />
      <CustomSelect className="w-full" onChange={(value) => updateFilter({ platform: value })} options={platformOptions} tone="lime" value={platform} />
      <CustomSelect className="w-full" onChange={(value) => updateFilter({ tag: value })} options={tagOptions} tone="lime" value={tag} />
    </section>
  );
}

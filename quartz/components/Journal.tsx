import type { QuartzComponent, QuartzComponentProps } from "./types"
import { resolveRelative, type FullSlug } from "../util/path"
// @ts-ignore Bundled as a browser script by Quartz.
import script from "./scripts/journal.inline"

function posts(files: QuartzComponentProps["allFiles"]) {
  return files.filter(
    (f) =>
      f.slug &&
      !f.slug.startsWith("tags/") &&
      f.slug !== "404" &&
      f.slug !== "index" &&
      !f.slug.endsWith("/index") &&
      !f.frontmatter?.unlisted,
  )
}

export const Notes: QuartzComponent = ({ allFiles, fileData }) => {
  const entries = posts(allFiles)
  const featured = entries.filter((f) => f.frontmatter?.featured).slice(0, 3)
  const recent = entries
    .filter((f) => !featured.includes(f))
    .sort(
      (a, b) =>
        (b.dates?.created?.getTime() ?? 0) - (a.dates?.created?.getTime() ?? 0) ||
        b.slug!.localeCompare(a.slug!),
    )
    .slice(0, 5)
  const section = (title: string, list: typeof entries) =>
    list.length > 0 && (
      <>
        <h3>{title}</h3>
        {list.map((f) => (
          <a href={resolveRelative(fileData.slug!, f.slug!)}>
            {f.frontmatter?.title}
            <small>
              {f.dates?.created?.toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "Asia/Shanghai",
              })}
            </small>
          </a>
        ))}
      </>
    )
  return (
    <nav class="journal-notes" aria-label="文章导航">
      {section("Selected Writing", featured)}
      {section("Recent Notes", recent)}
      <h3>Explore</h3>
      <a href={resolveRelative(fileData.slug!, "tags/index" as FullSlug)}>全部标签 →</a>
      <a href="https://github.com/cumthxy">GitHub ↗</a>
    </nav>
  )
}

export const Canopy: QuartzComponent = ({ fileData }) =>
  fileData.slug === "index" ? <canvas class="canopy" aria-hidden="true" /> : null

export const Board: QuartzComponent = ({ allFiles }) => {
  const count = posts(allFiles).length
  return (
    <section class="station" aria-label="小站信息">
      <div>
        <strong>CUMTHXY.GITHUB.IO</strong>
        <time aria-label="北京时间">--:--:--</time>
      </div>
      <div>
        ARRIVALS 到达<span>UTC+8</span>
      </div>
      <div class="ticket">
        ◆ 欢迎来访<span>山间手记</span>
      </div>
      <div>
        DEPARTURES 出发<span>{String(count).padStart(3, "0")} 篇</span>
      </div>
      <div class="ticket">
        ● OPEN<span>欢迎阅读</span>
      </div>
    </section>
  )
}
Board.afterDOMLoaded = script

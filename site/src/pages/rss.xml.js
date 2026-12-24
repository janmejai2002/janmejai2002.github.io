import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

// Cap the main feed to the latest 35 posts so rss.xml stays lightweight
// instead of dumping full HTML for 150+ historical articles.
// Per-track feeds (/rss/<track>.xml) can be added via src/pages/rss/[track].xml.js.
const MAX_ITEMS = 35;

export async function GET(context) {
  const posts = (await getCollection("blog", ({ data }) => !data.draft))
    .sort((a, b) => {
      const dateDiff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
      if (dateDiff !== 0) return dateDiff;
      return (b.data.publishedAt?.valueOf() ?? 0) - (a.data.publishedAt?.valueOf() ?? 0);
    })
    .slice(0, MAX_ITEMS);
  // Feed readers resolve nothing against the site, so root-relative links and
  // images have to be absolute in the full text.
  const origin = context.site.href.replace(/\/$/, "");
  const absolute = (html) => html.replace(/(href|src)="\/(?!\/)/g, `$1="${origin}/`);
  return rss({
    title: "janmejai.in",
    description: "Applied-AI articles that start from a real question and cite their sources.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id.replace(/\.md$/, "")}/`,
      categories: post.data.track ? [post.data.track] : undefined,
      content: post.rendered?.html ? absolute(post.rendered.html) : undefined,
    })),
    customData: "<language>en-us</language>",
  });
}

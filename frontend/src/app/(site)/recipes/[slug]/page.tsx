import { ContribRefs, ContributorsList } from "@/components/content/Contributors";
import { KeywordTags } from "@/components/content/KeywordTags";
import { marksFor } from "@/lib/contributors";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorLine } from "@/components/AuthorLine";
import { SuggestEditLink } from "@/components/SuggestEditLink";
import { ContentRenderer } from "@/components/content/ContentRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { api } from "@/lib/api";
import { pageMeta } from "@/lib/seo";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { container } from "@/lib/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = await api.recipe((await params).slug);
  return recipe ? pageMeta({ title: recipe.title, path: paths.recipe(recipe.slug), type: "article", authors: recipe.authors, keywords: recipe.keywords }) : {};
}

export default async function RecipePage({ params }: Props) {
  const recipe = await api.recipe((await params).slug);
  if (!recipe) notFound();
  const marks = marksFor(recipe.contributors);

  return (
    <article className={`${container} max-w-[1000px] py-10`}>
      <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.lists.recipes, href: paths.recipes() }, { label: recipe.title }]} />
      <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight">{recipe.title}<ContribRefs numbers={marks.title} /></h1>
      <div className="mt-3"><AuthorLine authors={recipe.authors} /></div>
      <div className="mt-8"><ContentRenderer html={recipe.body_html ?? ""}  marks={marks.headings} /></div>
      <KeywordTags keywords={recipe.keywords} />
      <ContributorsList contributors={recipe.contributors} />
      <SuggestEditLink type="recipes" id={recipe.id} />
    </article>
  );
}

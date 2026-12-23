import { PageShell } from "@/components/layout/page-shell";
import { getRequestDictionary } from "@/i18n/get-dictionary";

export default async function Loading() {
  const { locale, dict } = await getRequestDictionary();

  return (
    <PageShell
      locale={locale}
      title={dict.loading.title}
      description={dict.loading.description}
      homeLabel={dict.nav.home}
      crumbsLabel={dict.crumbs}
    />
  );
}

import { siteNav, type ResolvedNavItem } from '~/data/nav'

/** Chapter navigation with labels resolved from the active i18n locale. */
export function useSiteNav(): ComputedRef<ResolvedNavItem[]> {
  const { t } = useI18n()

  return computed(() =>
    siteNav.map((item) => ({
      ...item,
      label: t(`nav.${item.key}.label`),
      en: t(`nav.${item.key}.en`),
    })),
  )
}

import { siteNav, type ResolvedNavItem } from '~/data/nav'

/** Chapter navigation with labels and locale-prefixed links for the active locale. */
export function useSiteNav(): ComputedRef<ResolvedNavItem[]> {
  const { t } = useI18n()
  const localePath = useLocalePath()

  return computed(() =>
    siteNav.map((item) => ({
      ...item,
      to: localePath(item.to),
      label: t(`nav.${item.key}.label`),
      en: t(`nav.${item.key}.en`),
    })),
  )
}

import BookOS from '@material-design-icons/svg/outlined/book.svg?raw'
import HomeOS from '@material-design-icons/svg/outlined/home.svg?raw'
import BookRS from '@material-design-icons/svg/round/book.svg?raw'
import HomeRS from '@material-design-icons/svg/round/home.svg?raw'
import type { TNavigationLink } from './types'

export const NAVIGATION_LINKS: readonly TNavigationLink[] = [
    {
        activeIcon: HomeRS,
        inactiveIcon: HomeOS,
        href: '/',
        label: 'Home',
    },
    {
        activeIcon: BookRS,
        inactiveIcon: BookOS,
        href: '/articles/',
        label: 'Articles',
    },
] as const

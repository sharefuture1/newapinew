/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
// Modified by WendingAI (2027-01): benefit-led hero with dual CTA and a
// terminal-style quick-start card (AGPLv3 §7(c) change marking).
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

import { ConnectionPanel } from '../connection-panel'

interface HeroProps {
  isAuthenticated?: boolean
}

export function Hero(props: HeroProps) {
  const { t } = useTranslation()

  const highlights = [
    { icon: Zap, label: t('OpenAI-compatible') },
    { icon: ShieldCheck, label: t('Stable & fast') },
    { icon: Wallet, label: t('Pay as you go') },
  ]

  return (
    <section className='border-border/40 relative overflow-hidden border-b px-5 pt-20 pb-12 sm:px-8 md:pt-28 md:pb-16'>
      {/* Soft brand glow; purely decorative. */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center'
      >
        <div className='bg-primary/10 dark:bg-primary/15 h-[24rem] w-[52rem] rounded-full blur-3xl' />
      </div>

      <div className='max-w-container mx-auto w-full'>
        <div className='grid items-center gap-10 lg:grid-cols-12 lg:gap-12'>
          <div className='min-w-0 lg:col-span-6'>
            <span className='border-border/70 bg-background/70 text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur'>
              <span className='bg-primary size-1.5 rounded-full' />
              {t('OpenAI-compatible API')}
            </span>
            <h1 className='mt-5 text-[2.5rem] leading-[1.05] font-bold tracking-[-0.03em] break-words sm:text-5xl lg:text-6xl'>
              {t('One API key. Every model you need.')}
            </h1>
            <p className='text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg'>
              {t(
                'One endpoint and one balance for GPT, Claude, Gemini, DeepSeek and more — drop-in OpenAI-compatible, pay as you go.'
              )}
            </p>

            <div className='mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center'>
              <Button
                className='group h-11 w-full px-5 text-sm font-medium sm:w-auto'
                render={
                  <Link to={props.isAuthenticated ? '/keys' : '/sign-up'} />
                }
              >
                {props.isAuthenticated
                  ? t('Create API Key')
                  : t('Get an API key')}
                <ArrowUpRight className='ml-0.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
              </Button>
              <Button
                variant='outline'
                className='h-11 w-full px-5 text-sm font-medium sm:w-auto'
                render={<Link to='/pricing' />}
              >
                {t('View models & pricing')}
              </Button>
            </div>
            {!props.isAuthenticated && (
              <Link
                to='/sign-in'
                className='text-muted-foreground hover:text-foreground group mt-4 inline-flex items-center gap-1 text-sm font-medium transition-colors'
              >
                {t('Sign in')}
                <ArrowRight className='size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
              </Link>
            )}

            <ul className='text-muted-foreground mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm'>
              {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className='inline-flex items-center gap-1.5'>
                  <Icon className='text-primary size-4' aria-hidden='true' />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className='min-w-0 lg:col-span-6'>
            <ConnectionPanel />
          </div>
        </div>
      </div>
    </section>
  )
}

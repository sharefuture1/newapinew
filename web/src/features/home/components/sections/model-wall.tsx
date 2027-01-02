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
// Modified by WendingAI (2027-01): public model-family wall, no prices
// (AGPLv3 §7(c) change marking). Only publicly listed model names appear
// here; pricing stays behind sign-in.
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const MODEL_FAMILIES: { name: string; example?: string }[] = [
  { name: 'GPT', example: 'gpt-5.6-luna' },
  { name: 'Claude', example: 'claude-sonnet-5-5' },
  { name: 'Gemini' },
  { name: 'DeepSeek', example: 'deepseek-v4.1-flash' },
  { name: 'Qwen', example: 'qwen3.8-flash' },
  { name: 'GLM', example: 'glm-5.3' },
  { name: 'Kimi', example: 'kimi-k3' },
]

export function ModelWall() {
  const { t } = useTranslation()
  const families = [
    ...MODEL_FAMILIES,
    { name: t('Image models'), example: undefined },
  ]

  return (
    <section
      aria-labelledby='model-wall-title'
      className='border-border/40 border-b px-5 py-12 sm:px-8 md:py-16'
    >
      <div className='max-w-container mx-auto w-full'>
        <h2
          id='model-wall-title'
          className='text-2xl font-semibold tracking-tight sm:text-3xl'
        >
          {t('Every major model family, one key')}
        </h2>
        <ul className='mt-6 flex flex-wrap gap-2.5'>
          {families.map((family) => (
            <li
              key={family.name}
              className='border-border/70 bg-card inline-flex items-baseline gap-2 rounded-full border px-3.5 py-1.5'
            >
              <span className='text-sm font-medium'>{family.name}</span>
              {family.example && (
                <span className='text-muted-foreground font-mono text-xs'>
                  {family.example}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className='text-muted-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm'>
          {t('Per-token pricing in USD is shown in the console after sign-in.')}
          <Link
            to='/pricing'
            className='text-foreground hover:text-primary group inline-flex items-center gap-1 font-medium transition-colors'
          >
            {t('View models & pricing')}
            <ArrowRight className='size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
          </Link>
        </p>
      </div>
    </section>
  )
}

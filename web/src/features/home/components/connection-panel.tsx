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
// Modified by WendingAI (2026-11, 2027-01): dark terminal quick-start card
// with curl/Python tabs; no third-party client links (AGPLv3 §7(c)).
import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { useStatus } from '@/hooks/use-status'
import { cn } from '@/lib/utils'

/** The OpenAI-compatible route every client dials first. */
const PRIMARY_ENDPOINT = '/chat/completions'

type QuickStartTab = 'curl' | 'python'

interface ConnectionPanelProps {
  className?: string
}

export function ConnectionPanel(props: ConnectionPanelProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const [tab, setTab] = useState<QuickStartTab>('curl')

  // Admins set `server_address`; fall back to the address the visitor is on.
  const baseUrl = useMemo(() => {
    const configured = status?.server_address
    if (typeof configured === 'string' && configured.trim()) {
      return configured.trim().replace(/\/+$/, '')
    }
    if (typeof window !== 'undefined') {
      return window.location.origin
    }
    return ''
  }, [status])

  const fullUrl = `${baseUrl}/v1`
  const curlExample = [
    `curl ${fullUrl}/chat/completions \\`,
    '  -H "Authorization: Bearer $WENDINGAI_API_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  -d '{"model":"gpt-5.6-luna","messages":[{"role":"user","content":"Hello"}]}'`,
  ].join('\n')
  const pythonExample = [
    'import os',
    'from openai import OpenAI',
    '',
    'client = OpenAI(',
    `    base_url="${fullUrl}",`,
    '    api_key=os.environ["WENDINGAI_API_KEY"],',
    ')',
    'resp = client.chat.completions.create(',
    '    model="gpt-5.6-luna",',
    '    messages=[{"role": "user", "content": "Hello"}],',
    ')',
    'print(resp.choices[0].message.content)',
  ].join('\n')
  const example = tab === 'curl' ? curlExample : pythonExample
  const docsUrl =
    typeof status?.docs_link === 'string' && status.docs_link
      ? status.docs_link
      : undefined

  const tabs: { value: QuickStartTab; label: string }[] = [
    { value: 'curl', label: 'curl' },
    { value: 'python', label: 'Python' },
  ]

  return (
    <div
      className={cn(
        'min-w-0 overflow-hidden rounded-2xl bg-zinc-950 text-zinc-100 shadow-xl shadow-zinc-950/10 ring-1 ring-zinc-800 dark:ring-zinc-700/60',
        props.className
      )}
    >
      <div className='flex items-center gap-2 border-b border-zinc-800 px-4 py-3 sm:px-5'>
        <span aria-hidden='true' className='flex gap-1.5'>
          <span className='size-2.5 rounded-full bg-zinc-700' />
          <span className='size-2.5 rounded-full bg-zinc-700' />
          <span className='size-2.5 rounded-full bg-zinc-700' />
        </span>
        <div
          role='tablist'
          aria-label={t('Quick start')}
          className='ml-2 flex items-center gap-1'
        >
          {tabs.map((item) => (
            <button
              key={item.value}
              type='button'
              role='tab'
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={cn(
                'rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                tab === item.value
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <CopyButton
          value={example}
          tooltip={
            tab === 'curl' ? t('Copy curl example') : t('Copy Python example')
          }
          className='ml-auto shrink-0 text-zinc-300 hover:bg-zinc-800 hover:text-white'
        />
      </div>

      <div className='px-4 pt-4 sm:px-5'>
        <p className='text-[11px] font-medium tracking-wide text-zinc-500 uppercase'>
          {t('Base URL')}
        </p>
        <div className='mt-1 flex min-w-0 items-center gap-1'>
          <p className='min-w-0 truncate font-mono text-base font-semibold text-white sm:text-lg'>
            {fullUrl}
          </p>
          {baseUrl && (
            <CopyButton
              value={fullUrl}
              tooltip={t('Copy base URL')}
              className='shrink-0 text-zinc-300 hover:bg-zinc-800 hover:text-white'
            />
          )}
        </div>
      </div>

      <pre className='overflow-x-auto px-4 py-4 font-mono text-[11px] leading-relaxed whitespace-pre text-zinc-200 sm:px-5 sm:text-xs'>
        {example}
      </pre>

      <div className='flex flex-wrap items-center gap-2 border-t border-zinc-800 px-4 py-3 sm:px-5'>
        <span className='rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-wide text-indigo-300'>
          POST
        </span>
        <span className='min-w-0 truncate font-mono text-sm text-zinc-400'>
          {PRIMARY_ENDPOINT}
        </span>
        <span className='ml-auto flex items-center gap-4 text-xs'>
          <Link
            to='/keys'
            className='font-medium text-zinc-300 transition-colors hover:text-white'
          >
            {t('API Keys')}
          </Link>
          {docsUrl && (
            <a
              href={docsUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='font-medium text-zinc-300 transition-colors hover:text-white'
            >
              {t('Docs')}
            </a>
          )}
        </span>
      </div>
    </div>
  )
}

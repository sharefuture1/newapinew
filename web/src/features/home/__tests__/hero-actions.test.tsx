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
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Hero } from '../components/sections/hero'
import { ModelWall } from '../components/sections/model-wall'

vi.mock('@/hooks/use-status', () => ({
  useStatus: () => ({
    status: { server_address: 'https://gateway.example.com/' },
  }),
}))

async function renderAtHome(node: ReactNode) {
  const root = createRootRoute()
  const routes = [
    createRoute({
      getParentRoute: () => root,
      path: '/',
      component: () => node,
    }),
    ...['/sign-up', '/sign-in', '/pricing', '/keys', '/dashboard'].map((path) =>
      createRoute({
        getParentRoute: () => root,
        path,
        component: () => null,
      })
    ),
  ]
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

describe('landing hero actions', () => {
  it('leads with the benefit headline, not the site name', async () => {
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'One API key. Every model you need.'
    )
    expect(screen.getByText('OpenAI-compatible API')).toBeVisible()
  })

  it('offers get-a-key and models/pricing to signed-out visitors', async () => {
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(
      screen.getByRole('button', { name: 'Get an API key' })
    ).toHaveAttribute('href', '/sign-up')
    expect(
      screen.getByRole('button', { name: 'View models & pricing' })
    ).toHaveAttribute('href', '/pricing')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/sign-in'
    )
  })

  it('sends signed-in users to key creation', async () => {
    await renderAtHome(<Hero isAuthenticated />)

    expect(
      screen.getByRole('button', { name: 'Create API Key' })
    ).toHaveAttribute('href', '/keys')
    expect(
      screen.getByRole('button', { name: 'View models & pricing' })
    ).toHaveAttribute('href', '/pricing')
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
  })

  it('does not push wallet top-up or the shop in the hero', async () => {
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(screen.queryByText(/Wallet Top-up/i)).toBeNull()
    expect(screen.queryByText(/Shop/i)).toBeNull()
    expect(document.querySelector('a[href="/wallet"]')).toBeNull()
    expect(document.querySelector('a[href*="shop.wending.ai"]')).toBeNull()
  })

  it('does not link to third-party desktop clients', async () => {
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(screen.queryByText(/Cherry Studio/i)).toBeNull()
    expect(screen.queryByText(/CC Switch/i)).toBeNull()
    expect(document.querySelector('a[href*="cherry-ai.com"]')).toBeNull()
    expect(document.querySelector('a[href*="ccswitch.io"]')).toBeNull()
  })

  it('advertises the configured base URL and primary endpoint', async () => {
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(screen.getByText('https://gateway.example.com/v1')).toBeVisible()
    expect(screen.getByText('/chat/completions')).toBeVisible()
    expect(screen.getByText('POST')).toBeVisible()
  })

  it('switches the terminal card between curl and Python and copies it', async () => {
    const user = userEvent.setup()
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue()
    await renderAtHome(<Hero isAuthenticated={false} />)

    expect(
      screen.getByText(/curl https:\/\/gateway\.example\.com/)
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Copy curl example' }))
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('gpt-5.6-luna')
    )
    expect(writeText.mock.calls[0][0]).toContain('$WENDINGAI_API_KEY')
    expect(writeText.mock.calls[0][0]).not.toContain('gpt-6')

    await user.click(screen.getByRole('tab', { name: 'Python' }))
    expect(screen.getByText(/from openai import OpenAI/)).toBeVisible()
    await user.click(
      screen.getByRole('button', { name: 'Copy Python example' })
    )
    const python = writeText.mock.calls[1][0]
    expect(python).toContain('gpt-5.6-luna')
    expect(python).toContain('WENDINGAI_API_KEY')
    expect(python).not.toContain('gpt-6')
  })
})

describe('model wall', () => {
  it('is visible signed-out, lists families and no hidden models', async () => {
    await renderAtHome(<ModelWall />)

    for (const family of [
      'GPT',
      'Claude',
      'Gemini',
      'DeepSeek',
      'Qwen',
      'GLM',
      'Kimi',
      'Image models',
    ]) {
      expect(screen.getByText(family)).toBeVisible()
    }
    expect(screen.getByText('gpt-5.6-luna')).toBeVisible()
    expect(document.body.textContent).not.toContain('gpt-6')
    expect(
      screen.getByText(
        'Per-token pricing in USD is shown in the console after sign-in.'
      )
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'View models & pricing' })
    ).toHaveAttribute('href', '/pricing')
  })
})

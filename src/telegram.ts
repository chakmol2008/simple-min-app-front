// Инициализация Telegram WebApp: ready(), expand(), тема оформления.

import type { TelegramThemeParams, TelegramWebApp } from './telegram-types'

const THEME_VARS: Record<string, string> = {
  bg_color: '--tg-bg',
  secondary_bg_color: '--tg-secondary-bg',
  section_bg_color: '--tg-section-bg',
  text_color: '--tg-text',
  hint_color: '--tg-hint',
  subtitle_text_color: '--tg-subtitle',
  link_color: '--tg-link',
  button_color: '--tg-button',
  button_text_color: '--tg-button-text',
  accent_text_color: '--tg-accent',
  destructive_text_color: '--tg-destructive',
  header_bg_color: '--tg-header-bg',
}

export function getWebApp(): TelegramWebApp | null {
  return window.Telegram?.WebApp ?? null
}

export function initTelegram(): TelegramWebApp | null {
  const wa = getWebApp()
  if (!wa) {
    return null
  }

  try {
    wa.ready()
    wa.expand()
  } catch {
    // Старые версии клиента могут не поддерживать часть методов.
  }

  applyTheme(wa)

  try {
    wa.onEvent('themeChanged', () => applyTheme(wa))
  } catch {
    // ignore
  }

  try {
    wa.setHeaderColor('secondary_bg_color')
    wa.setBackgroundColor('bg_color')
  } catch {
    // ignore
  }

  return wa
}

function applyTheme(wa: TelegramWebApp): void {
  const root = document.documentElement
  const params = wa.themeParams ?? {}

  for (const [key, cssVar] of Object.entries(THEME_VARS)) {
    const value = params[key as keyof TelegramThemeParams]
    if (value) {
      root.style.setProperty(cssVar, value)
    }
  }

  root.dataset.theme = wa.colorScheme === 'dark' ? 'dark' : 'light'
}

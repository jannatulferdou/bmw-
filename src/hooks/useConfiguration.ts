import { useEffect, useState } from 'react'
import {
  configurationFromUrl,
  defaultConfiguration,
  parseConfiguration,
  serializeConfiguration,
  STORAGE_KEY,
} from '../lib/configuration'
import type { Configuration } from '../lib/configuration'

function initialConfiguration(): Configuration {
  const shared = configurationFromUrl(window.location.search)
  if (shared) return shared
  try {
    return (
      parseConfiguration(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')) ??
      defaultConfiguration
    )
  } catch {
    return defaultConfiguration
  }
}

export function useConfiguration() {
  const [configuration, setConfiguration] = useState(initialConfiguration)
  const [persistenceMessage, setPersistenceMessage] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeConfiguration(configuration)))
      setPersistenceMessage('Your choices are saved on this device.')
    } catch {
      setPersistenceMessage(
        'Device storage is unavailable. You can still share or download your build.',
      )
    }
    // A shared URL must reflect subsequent edits, including a reset.
    if (
      new URLSearchParams(window.location.search).has('paint') ||
      new URLSearchParams(window.location.search).has('wheels') ||
      new URLSearchParams(window.location.search).has('cabin')
    ) {
      const url = new URL(window.location.href)
      const serialized = serializeConfiguration(configuration)
      url.searchParams.set('paint', serialized.paint)
      url.searchParams.set('wheels', serialized.wheels)
      url.searchParams.set('cabin', serialized.cabin)
      window.history.replaceState(null, '', url)
    }
  }, [configuration])

  return { configuration, setConfiguration, persistenceMessage }
}

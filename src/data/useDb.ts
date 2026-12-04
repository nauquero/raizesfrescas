import { useSyncExternalStore } from 'react'
import { db, type DbState } from './db'

export function useDb(): DbState {
  return useSyncExternalStore(
    (onChange) => db.subscribe(onChange),
    () => db.getState(),
  )
}

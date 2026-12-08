import { useEffect, useState } from 'react'

export const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')

export function useFetch<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [s, setS] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    setS((x) => ({ ...x, loading: true, error: null }))
    fn().then((data) => live && setS({ data, error: null, loading: false }))
      .catch((e) => live && setS({ data: null, error: msg(e), loading: false }))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  return { ...s, reload: () => setN((x) => x + 1) }
}

// src/hooks/useApi.js
import { useState, useEffect, useCallback } from 'react'

/**
 * Generic hook that wraps an async API call with loading / error / data state.
 *
 * @param {Function} apiFn   - async function that returns data
 * @param {any[]}    deps    - dependency array (re-fetches when these change)
 * @param {any}      initial - initial value for `data`
 */
export function useApi(apiFn, deps = [], initial = null) {
  const [data,    setData]    = useState(initial)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const run = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFn()
      setData(result)
    } catch (e) {
      setError(e.message ?? 'Unknown error')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { run() }, [run])

  return { data, loading, error, refetch: run }
}

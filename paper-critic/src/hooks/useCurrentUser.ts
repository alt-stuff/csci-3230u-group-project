import { useEffect, useState } from 'react'
import { getCurrentUser, type AuthUser } from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'

export default function useCurrentUser() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
        setIsLoading(true);
        try {
            const user = await getCurrentUser();
            setUser(user);
        } catch (e) {
            setUser(null);
            setError(String(e));
        }
        setIsLoading(false);
    }

    load()
    return Hub.listen('auth', async ({ payload }) => {
        if (payload.event === 'signedIn') load()
        if (payload.event === 'signedOut') {
            setUser(null);
            setIsLoading(false);
        }
    })
  }, [])

  return { user, isLoading, error }
}

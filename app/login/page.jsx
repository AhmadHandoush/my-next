'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/auth-context'
import { login, loginWithGoogle } from '@/context/queries/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isGoogleReady, setIsGoogleReady] = useState(false)
  const googleButtonRef = useRef(null)
  const { setUserFromAuth } = useAuth()
  const loginMutation = useMutation({
    mutationFn: login,
  })
  const googleLoginMutation = useMutation({
    mutationFn: loginWithGoogle,
  })
  const router = useRouter()

  const saveAuthData = (data) => {
    const user = data?.results?.user ?? data?.user
    const accessToken = data?.results?.accessToken ?? data?.accessToken

    if (!user) {
      throw new Error('Login failed')
    }

    setUserFromAuth(user)
    if (accessToken) {
      sessionStorage.setItem('hnd_access_token', accessToken)
    }
    router.push('/')
  }

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) {
      return
    }

    const handleGoogleCredential = (response) => {
      if (!response?.credential) {
        setError('Google sign-in failed. Please try again.')
        return
      }

      setError('')
      googleLoginMutation.mutate(
        { idToken: response.credential },
        {
          onSuccess: (data) => {
            try {
              saveAuthData(data)
            } catch (err) {
              setError(err?.message || 'Google login failed')
            }
          },
          onError: (err) => {
            setError(err?.data?.error ?? err?.message ?? 'Google login failed')
          },
        }
      )
    }

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        return
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCredential,
      })
      googleButtonRef.current.innerHTML = ''
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'signin_with',
        width: 320,
      })
      setIsGoogleReady(true)
    }

    if (window.google?.accounts?.id) {
      initGoogleButton()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = initGoogleButton
    script.onerror = () => {
      setError('Could not load Google Sign-In. Please try again later.')
    }
    document.head.appendChild(script)
  }, [googleLoginMutation, router, setUserFromAuth])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          try {
            saveAuthData(data)
          } catch {
            setError(data?.error || 'Login failed')
          }
        },
        onError: (err) => {
          setError(err?.data?.error ?? err?.message ?? 'Login failed')
        },
      }
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="inline-block mb-4">
            <span className="text-2xl font-bold tracking-tight">HND</span>
          </Link>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loginMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loginMutation.isPending}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
            <div className="w-full flex items-center gap-2">
              <div className="h-px bg-border flex-1" />
              <span className="text-xs text-muted-foreground">OR</span>
              <div className="h-px bg-border flex-1" />
            </div>
            {!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
              <p className="text-xs text-muted-foreground text-center">
                Add <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> to enable Google sign-in.
              </p>
            ) : (
              <div className="w-full flex justify-center">
                {/* <div ref={googleButtonRef} className="min-h-10" /> */}
              </div>
            )}
            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && !isGoogleReady && (
              <p className="text-xs text-muted-foreground text-center">
                Loading Google sign-in...
              </p>
            )}
            <p className="text-sm text-muted-foreground text-center">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="text-primary font-medium hover:underline">
                Sign up
              </Link>
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Demo: demo@hnd.com / demo123
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

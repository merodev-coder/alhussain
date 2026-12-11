'use client'

import { api } from '@/lib/api'
import { authHeaders, clearAdminToken } from '@/lib/admin-token'
import AdminLogin from './admin-login'
import AdminDashboard from './admin-dashboard'
import { useEffect, useState } from 'react'
import { clientLogger } from '@/lib/client-logger'
import { Loader2 } from 'lucide-react'

export default function AdminPageClient() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/session`, {
          credentials: 'include',
          headers: authHeaders(),
        })
        const data = await response.json()
        if (data.authenticated !== true) clearAdminToken()
        setIsAuthenticated(data.authenticated === true)
      } catch (err) {
        clientLogger.error('Auth check failed', err)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (err) {
      clientLogger.error('Logout failed', err)
    }
    setIsAuthenticated(false)
  }

  if (loading) {
    return (
      <div role="status" className="flex items-center justify-center min-h-dvh">
        <Loader2 aria-hidden="true" className="size-10 animate-spin text-brand-primary motion-reduce:animate-none" />
        <span className="sr-only">جارٍ التحقق من جلسة الإدارة</span>
        </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin onLoginSuccess={handleLoginSuccess} />
    )
  }

  return (
    <AdminDashboard onLogout={handleLogout} />
  )
}

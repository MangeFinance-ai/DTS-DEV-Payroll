import { useOptionalAuth } from '../../auth/context/AuthContext'
import type { OrganizationLogo } from './payslip-logo'

/**
 * The active organization's logo, from what the app already loaded for the signed-in session (no extra request and no database change).
 * Null when there is none, or when rendered without a session (tests, previews): a payslip never needs the logo to work.
 */
export function useOrganizationLogo(): OrganizationLogo | null {
  const auth = useOptionalAuth()
  const org = auth?.organizationMemberships?.find((m) => m.organization_id === auth.activeOrganizationId)
  return org?.logo_path ? { path: org.logo_path, updatedAt: org.logo_updated_at ?? null } : null
}

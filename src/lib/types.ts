export type CouponStatus = 'active' | 'pending' | 'fulfilled' | 'expired'
export type ColorTheme = 'terracotta' | 'sage' | 'rose'

export interface Profile {
  id: string
  email: string
  username: string
  avatar_url: string | null
  created_at: string
}

export interface Coupon {
  id: string
  title: string
  description: string | null
  sender_id: string
  recipient_id: string
  expires_at: string
  status: CouponStatus
  color_theme: ColorTheme
  created_at: string
  used_at: string | null
  fulfilled_at: string | null
  sender?: Profile
  recipient?: Profile
}

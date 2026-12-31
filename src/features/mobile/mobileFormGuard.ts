/**
 * 移动端登录表单校验与键盘安全底部留白计算引擎（纯函数）
 */

export type PasswordStrengthLevel = 'weak' | 'medium' | 'strong'

export function evaluateMobileFormReadiness(input: {
  username: string
  password: string
  minPasswordLength?: number
}): {
  canSubmit: boolean
  strengthLevel: PasswordStrengthLevel
  hint: string
} {
  const user = String(input.username || '').trim()
  const pwd = String(input.password || '')
  const minLen =
    Number.isFinite(input.minPasswordLength) && input.minPasswordLength! >= 1
      ? Math.floor(input.minPasswordLength!)
      : 6

  let strengthLevel: PasswordStrengthLevel = 'weak'
  const hasLetter = /[A-Za-z]/.test(pwd)
  const hasDigit = /\d/.test(pwd)
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd)
  if (pwd.length >= 10 && hasLetter && hasDigit && hasSymbol) {
    strengthLevel = 'strong'
  } else if (pwd.length >= minLen && ((hasLetter && hasDigit) || pwd.length >= 9)) {
    strengthLevel = 'medium'
  }

  if (!user) {
    return { canSubmit: false, strengthLevel, hint: '请输入账号或邮箱' }
  }
  if (pwd.length < minLen) {
    return { canSubmit: false, strengthLevel, hint: `密码至少 ${minLen} 位` }
  }
  return { canSubmit: true, strengthLevel, hint: '表单已就绪' }
}

export function computeMobileAuthPaddingBottom(keyboardOpen: boolean): string {
  return keyboardOpen
    ? 'calc(var(--cf-kb-inset, 0px) + 1rem)'
    : 'max(1.25rem, env(safe-area-inset-bottom, 0px))'
}

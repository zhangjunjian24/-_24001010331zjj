/*
  文件：js/auth.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：登录与注册页逻辑：图形验证码、表单正则校验、密码强度、登录态保存与安全返回地址。
*/

const zhangAuthState = {
  captchaId: '',
  submitting: false
}

/* ============================================================
   1. 工具
   ============================================================ */
function zhangSafeReturn(value, fallback = 'index.html') {
  if (!value || typeof value !== 'string') return fallback
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//') || value.includes('..')) return fallback
  return value
}

function zhangAuthError(name, message) {
  const node = document.querySelector('[data-error-for="' + name + '"]')
  if (node) node.textContent = message || ''
}

function zhangAuthClearErrors() {
  document.querySelectorAll('[data-error-for]').forEach((node) => {
    node.textContent = ''
  })
}

function zhangAuthSetButton(button, busy, textBusy, textIdle) {
  if (!button) return
  button.disabled = busy
  button.textContent = busy ? textBusy : textIdle
}

/* ============================================================
   2. 图形验证码
   ============================================================ */
async function zhangLoadCaptcha(targetId) {
  const host = document.getElementById(targetId)
  if (!host) return
  host.innerHTML = '<span class="zhang-loading"><span class="zhang-spinner"></span></span>'
  try {
    const data = await zhangApi('/auth/captcha', { timeout: 10000 })
    zhangAuthState.captchaId = data.id
    host.innerHTML = data.svg
    host.title = '看不清？点击换一张'
  } catch (error) {
    host.innerHTML = '<span class="zhang-small zhang-muted" style="padding:8px;text-align:center">验证码加载失败，点击重试</span>'
    zhangAuthState.captchaId = ''
  }
}

function zhangBindCaptcha(targetId) {
  const host = document.getElementById(targetId)
  if (!host) return
  host.addEventListener('click', () => zhangLoadCaptcha(targetId))
}

/* ============================================================
   3. 密码显示与强度
   ============================================================ */
function zhangBindPasswordToggles() {
  document.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.togglePassword)
      if (!input) return
      const show = input.type === 'password'
      input.type = show ? 'text' : 'password'
      button.setAttribute('aria-label', show ? '隐藏密码' : '显示密码')
      button.style.color = show ? 'var(--zhang-jade)' : ''
    })
  })
}

function zhangPasswordStrength(value) {
  const text = String(value || '')
  let score = 0
  if (text.length >= 8) score += 1
  if (/[a-zA-Z]/.test(text)) score += 1
  if (/\d/.test(text)) score += 1
  if (/[^a-zA-Z0-9]/.test(text) || /[一-龥]/.test(text)) score += 1
  if (text.length >= 12) score += 1
  return Math.min(score, 5)
}

function zhangUpdateStrength(value) {
  const bar = document.getElementById('zhangStrengthBar')
  const label = document.getElementById('zhangStrengthText')
  if (!bar || !label) return
  const score = zhangPasswordStrength(value)
  const width = score === 0 ? 0 : Math.min(100, 20 + score * 16)
  const colors = ['#b5473a', '#b5473a', '#bd9336', '#2f7d63', '#1f5c4a']
  const labels = ['等待输入', '较弱', '一般', '良好', '较强', '很强']
  bar.style.width = width + '%'
  bar.style.background = colors[Math.min(score, 4)]
  label.textContent = '密码强度：' + labels[score]
}

/* ============================================================
   4. 登录
   ============================================================ */
function zhangInitLogin() {
  const form = document.getElementById('zhangLoginForm')
  if (!form) return
  zhangLoadCaptcha('zhangLoginCaptchaImg')
  zhangBindCaptcha('zhangLoginCaptchaImg')
  try {
    const remembered = localStorage.getItem('zhang_remember_username')
    if (remembered) document.getElementById('zhangLoginName').value = remembered
  } catch (error) { /* ignore */ }

  const fill = document.getElementById('zhangFillDemo')
  if (fill) {
    fill.addEventListener('click', () => {
      document.getElementById('zhangLoginName').value = 'demo'
      document.getElementById('zhangLoginPassword').value = 'demo123'
      zhangToast('已填入读者演示账号，请输入验证码', 'info')
      document.getElementById('zhangLoginCaptcha').focus()
    })
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (zhangAuthState.submitting) return
    zhangAuthClearErrors()

    const username = document.getElementById('zhangLoginName').value.trim()
    const password = document.getElementById('zhangLoginPassword').value
    const captcha = document.getElementById('zhangLoginCaptcha').value.trim()

    let valid = true
    if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(username)) {
      zhangAuthError('username', '用户名需为 3–20 位字母、数字、下划线或汉字')
      valid = false
    }
    if (password.length < 6 || password.length > 32) {
      zhangAuthError('password', '密码长度需为 6–32 位')
      valid = false
    }
    if (!/^[A-Za-z0-9]{4}$/.test(captcha)) {
      zhangAuthError('captcha', '请输入 4 位图形验证码')
      valid = false
    }
    if (!zhangAuthState.captchaId) {
      zhangAuthError('captcha', '验证码已失效，请点击图片刷新')
      valid = false
    }
    if (!valid) return

    zhangAuthState.submitting = true
    const button = document.getElementById('zhangLoginSubmit')
    zhangAuthSetButton(button, true, '正在登录…', '登录')
    try {
      const data = await zhangApi('/auth/login', {
        method: 'POST',
        body: { username, password, captchaId: zhangAuthState.captchaId, captcha },
        timeout: 15000
      })
      zhangSaveAuth(data.token, data.user)
      try {
        const remember = document.getElementById('zhangRemember').checked
        if (remember) localStorage.setItem('zhang_remember_username', username)
        else localStorage.removeItem('zhang_remember_username')
      } catch (error) { /* ignore */ }
      zhangToast('登录成功，欢迎回来')
      const back = zhangSafeReturn(zhangUrlParam('returnTo', ''), 'index.html')
      window.setTimeout(() => (location.href = back), 600)
    } catch (error) {
      zhangToast(error.message, 'error')
      zhangAuthError('captcha', error.code === 400 ? '验证码或账号信息不正确，请重试' : '')
      document.getElementById('zhangLoginCaptcha').value = ''
      zhangAuthState.captchaId = ''
      zhangLoadCaptcha('zhangLoginCaptchaImg')
    } finally {
      zhangAuthState.submitting = false
      zhangAuthSetButton(button, false, '正在登录…', '登录')
    }
  })
}

/* ============================================================
   5. 注册
   ============================================================ */
function zhangInitRegister() {
  const form = document.getElementById('zhangRegisterForm')
  if (!form) return
  zhangLoadCaptcha('zhangRegCaptchaImg')
  zhangBindCaptcha('zhangRegCaptchaImg')
  const next = document.getElementById('zhangRegisterNext')
  const step = document.getElementById('zhangRegisterStep')
  const captchaField = document.getElementById('zhangRegCaptcha')?.closest('.zhang-field')
  const agree = document.getElementById('zhangAgree')?.closest('label')
  const agreeError = document.querySelector('[data-error-for="agree"]')
  const submit = document.getElementById('zhangRegisterSubmit')
  let secondStep = false
  if (captchaField && agree && agreeError && submit) {
    captchaField.hidden = true; agree.hidden = true; agreeError.hidden = true; submit.hidden = true
    next.addEventListener('click', () => {
      const username = document.getElementById('zhangRegName').value.trim()
      const nickname = document.getElementById('zhangRegNickname').value.trim()
      if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(username) || !nickname) {
        zhangAuthError('username', '请先填写有效用户名和昵称'); return
      }
      secondStep = true; captchaField.hidden = false; agree.hidden = false; agreeError.hidden = false; submit.hidden = false; next.hidden = true
      step.textContent = '第 2 步 / 2：设置密码、验证码并确认隐私说明。'
      document.getElementById('zhangRegPassword').focus()
    })
  }

  const password = document.getElementById('zhangRegPassword')
  password.addEventListener('input', () => zhangUpdateStrength(password.value))

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (!secondStep && next) return
    if (zhangAuthState.submitting) return
    zhangAuthClearErrors()

    const username = document.getElementById('zhangRegName').value.trim()
    const nickname = document.getElementById('zhangRegNickname').value.trim()
    const email = document.getElementById('zhangRegEmail').value.trim()
    const pwd = password.value
    const confirm = document.getElementById('zhangRegConfirm').value
    const captcha = document.getElementById('zhangRegCaptcha').value.trim()
    const agree = document.getElementById('zhangAgree').checked

    let valid = true
    if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(username)) {
      zhangAuthError('username', '用户名需为 3–20 位字母、数字、下划线或汉字')
      valid = false
    }
    if (nickname.length < 1 || nickname.length > 20) {
      zhangAuthError('nickname', '昵称需为 1–20 个字符')
      valid = false
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      zhangAuthError('email', '邮箱格式不正确')
      valid = false
    }
    if (pwd.length < 6 || pwd.length > 32) {
      zhangAuthError('password', '密码长度需为 6–32 位')
      valid = false
    }
    if (confirm !== pwd) {
      zhangAuthError('confirm', '两次输入的密码不一致')
      valid = false
    }
    if (!/^[A-Za-z0-9]{4}$/.test(captcha)) {
      zhangAuthError('captcha', '请输入 4 位图形验证码')
      valid = false
    }
    if (!agree) {
      zhangAuthError('agree', '请先阅读并同意隐私与使用说明')
      valid = false
    }
    if (!valid) return

    zhangAuthState.submitting = true
    const button = document.getElementById('zhangRegisterSubmit')
    zhangAuthSetButton(button, true, '正在创建…', '注册并开始')
    try {
      const data = await zhangApi('/auth/register', {
        method: 'POST',
        body: { username, nickname, email, password: pwd, captchaId: zhangAuthState.captchaId, captcha },
        timeout: 15000
      })
      if (data && data.token) {
        zhangSaveAuth(data.token, data.user)
        zhangToast('注册成功，已经为你登录')
        const back = zhangSafeReturn(zhangUrlParam('returnTo', ''), 'index.html')
        window.setTimeout(() => (location.href = back), 700)
      } else {
        zhangToast('注册成功，请登录')
        window.setTimeout(() => (location.href = 'login.html'), 700)
      }
    } catch (error) {
      if (error.code === 409) zhangAuthError('username', '这个用户名已经被使用了')
      else if (error.code === 400) zhangAuthError('captcha', '验证码不正确或已过期')
      zhangToast(error.message, 'error')
      document.getElementById('zhangRegCaptcha').value = ''
      zhangAuthState.captchaId = ''
      zhangLoadCaptcha('zhangRegCaptchaImg')
    } finally {
      zhangAuthState.submitting = false
      zhangAuthSetButton(button, false, '正在创建…', '注册并开始')
    }
  })
}

/* ============================================================
   6. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhangBindPasswordToggles()
  if (document.body.dataset.zhangAuth === 'login') zhangInitLogin()
  if (document.body.dataset.zhangAuth === 'register') zhangInitRegister()
})

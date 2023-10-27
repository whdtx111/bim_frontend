import { getPasswordResetFinalizationRoute } from '@/modules/core/helpers/routeHelper'
import { getUserByEmail } from '@/modules/core/repositories/users'
import { getServerInfo } from '@/modules/core/services/generic'
import {
  EmailTemplateParams,
  renderEmail
} from '@/modules/emails/services/emailRendering'
import { sendEmail } from '@/modules/emails/services/sending'
import { InvalidPasswordRecoveryRequestError } from '@/modules/pwdreset/errors'
import {
  createToken,
  getPendingToken,
  PasswordResetTokenRecord
} from '@/modules/pwdreset/repositories'
import { getFrontendOrigin } from '@/modules/shared/helpers/envHelper'

const EMAIL_SUBJECT = 'Speckle Account Password Reset'

/**
 * Initialize and validate password reset request
 */
async function initializeNewToken(email: string) {
  if (!email) throw new InvalidPasswordRecoveryRequestError('电子邮件地址为空')

  const [user, tokenAlreadyExists] = await Promise.all([
    getUserByEmail(email),
    getPendingToken({ email }).then((t) => !!t)
  ])

  if (!user) {
    throw new InvalidPasswordRecoveryRequestError('没有找到具有该电子邮件地址的用户')
  }

  if (tokenAlreadyExists) {
    throw new InvalidPasswordRecoveryRequestError(
      '已发送密码重置请求，请在一个小时内再次尝试或者查看我们发送的说明邮件。'
    )
  }

  const [serverInfo, newToken] = await Promise.all([
    getServerInfo(),
    createToken(email)
  ])

  return { user, serverInfo, email, newToken }
}

type PasswordRecoveryRequestState = Awaited<ReturnType<typeof initializeNewToken>>

function buildResetLink(token: PasswordResetTokenRecord) {
  return new URL(
    getPasswordResetFinalizationRoute(token.id),
    getFrontendOrigin()
  ).toString()
}

function buildMjmlBody() {
  const bodyStart = `<mj-text>您刚刚要求重置您的帐号的密码。请按以下按钮以完成此程序：</mj-text>`

  const bodyEnd = `<mj-text>以上链接有效期为 <strong>1 小时</strong>， 如果您没有要求重置密码，请随意忽略这封邮件。</mj-text>`

  return {
    bodyStart,
    bodyEnd
  }
}

function buildTextBody() {
  const bodyStart = `您好,\n\n您刚刚要求重置您的帐户的密码。请使用下面的链接来完成这个过程:`
  const bodyEnd = `以上链接有效期为 小时， 如果您没有要求重置密码，请随意忽略这封邮件。`

  return {
    bodyStart,
    bodyEnd
  }
}

function buildEmailTemplateParams(
  state: PasswordRecoveryRequestState
): EmailTemplateParams {
  const { newToken } = state

  return {
    mjml: buildMjmlBody(),
    text: buildTextBody(),
    cta: {
      title: '重置密码',
      url: buildResetLink(newToken)
    }
  }
}

async function sendResetEmail(state: PasswordRecoveryRequestState) {
  const emailTemplateParams = buildEmailTemplateParams(state)
  const { html, text } = await renderEmail(
    emailTemplateParams,
    state.serverInfo,
    state.user
  )
  await sendEmail({
    to: state.email,
    subject: EMAIL_SUBJECT,
    text,
    html
  })
}

/**
 * Request a new password recovery and send out the e-mail if the request is valid
 */
export async function requestPasswordRecovery(email: string) {
  const state = await initializeNewToken(email)
  await sendResetEmail(state)
}

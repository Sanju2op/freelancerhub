import { Resend } from 'resend'

import { env } from '@/env'

const resend = new Resend(env.RESEND_API_KEY)
const from = 'FreelanceHub <onboarding@resend.dev>'

type EmailResult = Awaited<ReturnType<typeof resend.emails.send>>

function appUrl(path: string): string {
  return new URL(path, env.NEXT_PUBLIC_APP_URL).toString()
}

function sendEmail(to: string, subject: string, html: string): Promise<EmailResult> {
  return resend.emails.send({
    from,
    to,
    subject,
    html,
  })
}

export function sendVerificationEmail(to: string, code: string): Promise<EmailResult> {
  return sendEmail(
    to,
    'Verify your FreelanceHub email',
    `<p>Your FreelanceHub verification code is <strong>${code}</strong>.</p>`,
  )
}

export function sendProposalAcceptedEmail(
  to: string,
  jobTitle: string,
  contractId: string,
): Promise<EmailResult> {
  return sendEmail(
    to,
    `Proposal accepted: ${jobTitle}`,
    `<p>Your proposal was accepted.</p><p>View the contract: <a href="${appUrl(
      `/contracts/${contractId}`,
    )}">${jobTitle}</a></p>`,
  )
}

export function sendProposalRejectedEmail(to: string, jobTitle: string): Promise<EmailResult> {
  return sendEmail(
    to,
    `Proposal update: ${jobTitle}`,
    `<p>Your proposal for <strong>${jobTitle}</strong> was not selected.</p>`,
  )
}

export function sendContractCreatedEmail(
  to: string,
  jobTitle: string,
  contractId: string,
): Promise<EmailResult> {
  return sendEmail(
    to,
    `Contract created: ${jobTitle}`,
    `<p>A contract has been created for <strong>${jobTitle}</strong>.</p><p><a href="${appUrl(
      `/contracts/${contractId}`,
    )}">Open contract</a></p>`,
  )
}

export function sendCompletionEmail(to: string, jobTitle: string): Promise<EmailResult> {
  return sendEmail(
    to,
    `Contract completed: ${jobTitle}`,
    `<p>The contract for <strong>${jobTitle}</strong> has been marked complete.</p>`,
  )
}

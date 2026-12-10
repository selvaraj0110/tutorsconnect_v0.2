import type { Payment, RequestInput, State, Status } from '../domain/types'
import { ensure, pay, request, review, transition } from '../domain/rules'
import { update } from './store'

export interface MarketplaceCommands {
  requestDemo(actor: string, input: RequestInput): Promise<string>
  changeBooking(actor: string, booking: string, status: Status, reason: string, slot: string): Promise<void>
  postReview(actor: string, booking: string, stars: number, body: string): Promise<void>
  checkout(actor: string, plan: string, months: number, result: Payment['result']): Promise<Payment>
}

// The browser lock serialises concurrent booking and checkout tabs on the same origin.
async function transaction<T>(actor: string, apply: (draft: State) => T): Promise<T> {
  const commit = () => update(draft => {
    ensure(draft.user === actor, 'The active demo account changed. Open the request in the correct account.')
    return apply(draft)
  })
  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request('tutorconnect:marketplace:v2', commit)
  }
  return commit()
}

export const marketplace: MarketplaceCommands = {
  requestDemo: (actor, input) => transaction(actor, draft => request(draft, input)),
  changeBooking: (actor, booking, status, reason, slot) =>
    transaction(actor, draft => transition(draft, booking, status, reason, slot)),
  postReview: (actor, booking, stars, body) =>
    transaction(actor, draft => review(draft, booking, stars, body)),
  checkout: (actor, plan, months, result) =>
    transaction(actor, draft => pay(draft, plan, months, result))
}

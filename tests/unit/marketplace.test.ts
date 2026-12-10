import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { child, newTeacher, seed } from '../../src/mocks/seed'
import { dayKey, ist, plusMonths } from '../../src/domain/time'
import {
  actions, available, eligible, expire, moderate, options, parentOf, pay, published,
  request, review, saveChild, saveTeacher, search, sendMessage, teacherOf, transition
} from '../../src/domain/rules'
import type { RequestInput, State, TeacherPrivateProfile } from '../../src/domain/types'
import { otpResult } from '../../src/services/store'

let state: State
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-10T03:30:00Z'))
  state = seed()
  state.user = 'p1'
})
afterEach(() => vi.useRealTimers())

function bookingInput(): RequestInput {
  return {
    teacher: 't1', childId: 'c1', subject: 'Mathematics', mode: 'Online',
    slot: options(state, teacherOf(state, 't1'), 'p1')[0],
    alternate: '', budget: 500, notes: 'Practise fractions.', consent: true
  }
}

describe('registration and discovery', () => {
  it('handles incorrect, expired and rate-limited OTPs separately', () => {
    expect(otpResult('123456', 100, 0, 99)).toBe('')
    expect(otpResult('000000', 100, 0, 99)).toMatch(/Incorrect/)
    expect(otpResult('123456', 100, 2, 100)).toMatch(/expired/)
    expect(otpResult('123456', 100, 3, 99)).toMatch(/many attempts/)
  })

  it('requires consent for a nickname-only child profile and supports edits', () => {
    const draft = child('', 'Mithra')
    expect(() => saveChild(state, draft, false)).toThrow(/consent/)
    expect(() => saveChild(state, { ...draft, nickname: 'Has Two Names' }, true)).toThrow()
    saveChild(state, draft, true)
    const parent = parentOf(state)
    const saved = parent.children.find(c => c.id === parent.selected)!
    saveChild(state, { ...saved, grade: '6' }, true)
    expect(parent.children.filter(c => c.id === saved.id)).toHaveLength(1)
    expect(saved.grade).toBe('6')
  })

  it('combines filters and returns only the fields approved for a parent', () => {
    const matches = search(state, { q: 'Adyar', subject: 'Mathematics', grade: '8', board: 'CBSE', max: '500' })
    expect(matches.map(t => t.id)).toEqual(['t1'])
    expect(Object.keys(matches[0]).sort()).toEqual([
      'area','bio','boards','city','count','degree','distance','eligible','experience','fee','grades',
      'id','institution','languages','method','modes','name','photo','rating','slots','sponsored',
      'state','subjects'
    ].sort())
    expect(search(state, { q: 'no-such-tutor' })).toEqual([])
    state.user = 'admin'
    expect(search(state)).toEqual([])
  })

  it.each([
    ['pending', { stage: 'Submitted' }], ['rejected', { stage: 'Rejected' }],
    ['suspended', { suspended: true }], ['paused', { paused: true }], ['unscheduled', { slots: [] }]
  ] as const)('rejects a %s teacher at both discovery and submission', (_, changes) => {
    const input = bookingInput()
    Object.assign(teacherOf(state, 't1'), changes)
    expect(search(state).map(t => t.id)).not.toContain('t1')
    expect(() => request(state, input)).toThrow(/unavailable/)
  })

  it('requires a separate background check for home tuition', () => {
    const tutor = teacherOf(state, 't1')
    tutor.checks.background = 'Pending'
    expect(published(state, tutor).modes).toEqual(['Online'])
    expect(() => request(state, { ...bookingInput(), mode: 'Home' })).toThrow(/unavailable/)
    tutor.modes = ['Home']
    expect(eligible(state, tutor)).toBe(false)
  })

  it('keeps rejected and resubmitted profiles hidden until approval and payment', () => {
    const tutor: TeacherPrivateProfile = {
      ...teacherOf(state, 't1'), ...{id:'t-new', name:'Sample Teacher', subscription:newTeacher('t-new').subscription}
    }
    state.user = ''
    saveTeacher(state, tutor, true)
    state.user = 'admin'
    const checks = { ...tutor.checks }
    moderate(state, tutor.id, checks, 'Rejected', 'Clarify your qualification')
    state.user = tutor.id
    expect(() => pay(state, 'basic', 1, 'Success')).toThrow(/Approval/)
    saveTeacher(state, teacherOf(state), true)
    expect(teacherOf(state).stage).toBe('Resubmitted')
    state.user = 'admin'
    moderate(state, tutor.id, checks, 'Approved')
    expect(eligible(state, teacherOf(state, tutor.id))).toBe(false)
    state.user = tutor.id
    pay(state, 'basic', 1, 'Success')
    expect(search(state, {}, 'p1').map(t => t.id)).toContain(tutor.id)
  })
})

describe('demo sessions', () => {
  it('charges one lead and sends one tutor notice despite a repeat submission', () => {
    const input = bookingInput()
    const before = teacherOf(state, 't1').subscription.used
    const count = state.alerts.length
    const id = request(state, input)
    expect(() => request(state, input)).toThrow(/already/)
    expect(teacherOf(state, 't1').subscription.used).toBe(before + 1)
    expect(state.alerts).toHaveLength(count + 1)
    expect(state.alerts[0]).toMatchObject({ user: 't1', path: '/teacher/requests/'+id })
  })

  it('stops at the last allowed lead', () => {
    const tutor = teacherOf(state, 't1')
    tutor.subscription = { ...tutor.subscription, plan: 'basic', used: 9 }
    const input = bookingInput()
    request(state, input)
    expect(eligible(state, tutor)).toBe(false)
    expect(() => request(state, input)).toThrow(/unavailable/)
    expect(tutor.subscription.used).toBe(10)
  })

  it('prevents overlaps for the same teacher or family, including partial overlaps', () => {
    const input = bookingInput()
    request(state, input)
    const tutor = teacherOf(state, 't1')
    expect(available(state, tutor, 'p2', input.slot)).toBe(false)
    const otherTutor = teacherOf(state, 't2')
    const first = input.slot.slice(0, 11)+'10:15'
    otherTutor.slots.push({day:new Date(first.slice(0,10)).getUTCDay(), time:'10:15'})
    expect(available(state, otherTutor, 'p1', first)).toBe(false)
    expect(available(state, otherTutor, 'p2', first)).toBe(true)
  })

  it('supports a reschedule, confirmation, completion and one parent review', () => {
    const input = bookingInput()
    const id = request(state, input)
    const booking = state.bookings[0]
    state.user = 't1'
    expect(() => transition(state,id,'Reschedule requested','',input.slot)).toThrow()
    const alternate = options(state,teacherOf(state),'p1',id).find(t => t!==input.slot)!
    transition(state,id,'Reschedule requested','Try this time.',alternate)
    expect(() => transition(state,id,'Confirmed')).toThrow()
    state.user = 'p1'
    transition(state,id,'Confirmed')
    expect(() => review(state,id,5,'Good lesson')).toThrow()
    state.user = 't1'
    transition(state,id,'Completed')
    state.user = 'p1'
    review(state,id,5,'The examples helped.')
    expect(() => review(state,id,4,'Second review')).toThrow()
    expect(actions(booking,'teacher')).toEqual([])
    expect(booking.history.map(h=>h.state)).toEqual(['Pending','Reschedule requested','Confirmed','Completed'])
  })

  it('releases cancelled reservations, expires pending ones once, and preserves confirmed sessions', () => {
    const input = bookingInput()
    const id = request(state, input)
    transition(state,id,'Cancelled')
    expect(available(state,teacherOf(state,'t1'),'p1',input.slot)).toBe(true)
    const nextId = request(state, input)
    vi.setSystemTime(ist(input.slot)+1000)
    expire(state)
    expire(state)
    expect(state.bookings.find(b=>b.id===nextId)?.history.filter(h=>h.state==='Expired')).toHaveLength(1)
    expect(state.bookings.find(b=>b.id==='TC-103')?.state).toBe('Confirmed')
  })

  it('rejects invalid contact text, blocked conversations and other families’ actions', () => {
    const input = bookingInput()
    expect(() => request(state,{...input,notes:'learner@example.com'})).toThrow(/contact/)
    const id = request(state,input)
    parentOf(state).blocked.push('t1')
    expect(() => sendMessage(state,id,'Hello')).toThrow(/blocked/)
    state.user='p2'
    expect(() => transition(state,id,'Cancelled')).toThrow()
  })
})

describe('subscription cycles', () => {
  it.each(['Failed','Cancelled'] as const)('leaves an expired plan untouched on %s checkout', result => {
    state.user='t13'
    const before=structuredClone(teacherOf(state).subscription)
    const payment=pay(state,'pro',3,result)
    expect(payment.amount).toBe(599*3)
    expect(teacherOf(state).subscription).toEqual(before)
    expect(eligible(state,teacherOf(state))).toBe(false)
  })

  it('restores an expired teacher after payment and lets them manage a prior confirmation', () => {
    state.user='t13'
    expect(eligible(state,teacherOf(state))).toBe(false)
    transition(state,'TC-105','Completed')
    pay(state,'pro',3,'Success')
    expect(teacherOf(state).subscription).toMatchObject({used:0,status:'Active',expires:plusMonths(dayKey(),3)})
    expect(eligible(state,teacherOf(state))).toBe(true)
  })

  it('applies prepaid allowances exactly once at each cycle boundary', () => {
    state.user='t1'
    const tutor=teacherOf(state)
    const first=tutor.subscription.expires
    const used=tutor.subscription.used
    pay(state,'pro',3,'Success')
    pay(state,'pro',1,'Success')
    expect(tutor.subscription.used).toBe(used)
    vi.setSystemTime(ist(first+'T00:01'))
    expire(state)
    expect(tutor.subscription).toMatchObject({used:0,months:3})
    tutor.subscription.used=4
    expire(state)
    expect(tutor.subscription.used).toBe(4)
    vi.setSystemTime(ist(plusMonths(first,3)+'T00:01'))
    expire(state)
    expect(tutor.subscription).toMatchObject({used:0,months:1})
    expect(plusMonths('2028-01-31',1)).toBe('2028-02-29')
  })
})

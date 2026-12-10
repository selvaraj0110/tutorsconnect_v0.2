import { Link } from 'react-router-dom'
import { Modal } from '../components/ui'
import { options } from '../domain/rules'
import { money, when } from '../domain/time'
import type { TeacherPublicProfile } from '../domain/types'
import { useT } from '../i18n'
import { useData } from '../services/store'

type Props = { tutors: TeacherPublicProfile[]; close: () => void }

export function Comparison({ tutors, close }: Props) {
  const state = useData()
  const t = useT()
  const rows: [string, (tutor: TeacherPublicProfile) => string][] = [
    ['Teaching fee', tutor => money(tutor.fee) + ' / ' + t('per hour')],
    ['Subject', tutor => tutor.subjects.map(s => t(s)).join(', ')],
    ['Class', tutor => tutor.grades.join(', ')],
    ['Board', tutor => tutor.boards.join(', ')],
    ['Qualification', tutor => tutor.degree],
    ['Teaching experience', tutor => tutor.experience + ' ' + t('years')],
    ['Language', tutor => tutor.languages.map(language => t(language)).join(', ')],
    ['Tuition mode', tutor => tutor.modes.map(mode => t(mode)).join(' / ')],
    ['Home distance', tutor => tutor.modes.includes('Home') ? tutor.distance + ' km · ' + tutor.area : t('Online only')],
    ['Rating', tutor => tutor.count ? tutor.rating.toFixed(1) + ' / 5 (' + tutor.count + ')' : t('New')],
    ['Verification', () => t('Demo verified')],
    ['Next free demo', tutor => when(options(state, tutor, state.user)[0] || '')]
  ]

  return (
    <Modal wide title={t('Compare tutors')} close={close}>
      <div className="comparison-scroll" tabIndex={0} role="region" aria-label={t('Compare tutors')}>
        <table className="comparison-table" aria-label={t('Compare tutors')}>
          <thead>
            <tr>
              <th scope="col">{t('Tutor')}</th>
              {tutors.map(tutor => (
                <th scope="col" key={tutor.id}>
                  <Link to={'/parent/teachers/' + tutor.id} onClick={close}>{tutor.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{t(label)}</th>
                {tutors.map(tutor => <td key={tutor.id}>{value(tutor)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}

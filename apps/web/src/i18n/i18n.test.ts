import az from './az.json'
import ru from './ru.json'

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]))

it('az and ru have the same keys', () => {
  expect(keys(ru).sort()).toEqual(keys(az).sort())
})

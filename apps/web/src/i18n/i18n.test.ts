import az from './az.json'
import ru from './ru.json'

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]))

// Cəm formaları dilə görə fərqlənir (ru: _one/_few/_many/_other), ona görə əsas açar müqayisə olunur
const base = (o: object) => [...new Set(keys(o).map((k) => k.replace(/_(one|few|many|other)$/, '')))].sort()

it('az and ru have the same keys', () => {
  expect(base(ru)).toEqual(base(az))
})

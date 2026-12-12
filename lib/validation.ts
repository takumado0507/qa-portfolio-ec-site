export type CustomerInfo = {
  name: string
  postal: string
  address: string
  phone: string
  email: string
}

export type CustomerErrors = Partial<Record<keyof CustomerInfo, string>>

const KANJI = '\\u3400-\\u4DBF\\u4E00-\\u9FFF\\u3005\\u3006'
const HIRAGANA = '\\u3041-\\u3096\\u309D\\u309E'
// Full-width katakana excluding "・" (U+30FB); "ー" is listed separately.
const KATAKANA = '\\u30A1-\\u30FA\\u30FD\\u30FE'
const ALPHA = 'A-Za-z\\uFF21-\\uFF3A\\uFF41-\\uFF5A'
const DIGIT = '0-9\\uFF10-\\uFF19'
const SPACE = ' \\u3000'

const NAME_PATTERN = new RegExp(`^[${KANJI}${HIRAGANA}${KATAKANA}${ALPHA}${SPACE}ー]+$`)
const ADDRESS_PATTERN = new RegExp(
  `^[${KANJI}${HIRAGANA}${KATAKANA}${ALPHA}${DIGIT}${SPACE}\\-ー]+$`,
)
const POSTAL_PATTERN = /^[0-9]{7}$/
const PHONE_PATTERN = /^[0-9]{10,11}$/
const EMAIL_PATTERN = /^[A-Za-z0-9._+-]+@[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+$/

const charLength = (value: string) => Array.from(value).length

export function validateCustomer(info: CustomerInfo): CustomerErrors {
  const errors: CustomerErrors = {}

  if (info.name.trim() === '') errors.name = '氏名を入力してください'
  else if (charLength(info.name) > 50) errors.name = '氏名は50文字以内で入力してください'
  else if (!NAME_PATTERN.test(info.name))
    errors.name = '氏名に使用できない文字が含まれています（記号・半角カタカナ・数字は使用できません）'

  if (info.postal === '') errors.postal = '郵便番号を入力してください'
  else if (!POSTAL_PATTERN.test(info.postal))
    errors.postal = '郵便番号は半角数字7桁（ハイフンなし）で入力してください'

  if (info.address.trim() === '') errors.address = '住所を入力してください'
  else if (charLength(info.address) > 100) errors.address = '住所は100文字以内で入力してください'
  else if (!ADDRESS_PATTERN.test(info.address))
    errors.address =
      '住所に使用できない文字が含まれています（半角カタカナ・特殊記号・機種依存文字は使用できません）'

  if (info.phone === '') errors.phone = '電話番号を入力してください'
  else if (!PHONE_PATTERN.test(info.phone))
    errors.phone = '電話番号は半角数字10〜11桁（ハイフンなし）で入力してください'

  if (info.email === '') errors.email = 'メールアドレスを入力してください'
  else if (charLength(info.email) > 254)
    errors.email = 'メールアドレスは254文字以内で入力してください'
  else if (!EMAIL_PATTERN.test(info.email))
    errors.email = 'メールアドレスの形式が正しくありません（例: user@example.com）'

  return errors
}

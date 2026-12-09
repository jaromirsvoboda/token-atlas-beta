// GPT-2's byte-to-unicode table, inverted: byte-level BPE vocabularies (GPT-2,
// Llama 3, Qwen, DeepSeek) store each byte as a printable stand-in character;
// this maps the stand-in back to the real byte.
export const UNICODE_TO_BYTE: ReadonlyMap<string, number> = (() => {
  const bs: number[] = []
  const range = (a: string, b: string) => {
    for (let i = a.codePointAt(0)!; i <= b.codePointAt(0)!; i++) bs.push(i)
  }
  range('!', '~')
  range('¡', '¬')
  range('®', 'ÿ')
  const cs = [...bs]
  let n = 0
  for (let b = 0; b < 256; b++) {
    if (!bs.includes(b)) {
      bs.push(b)
      cs.push(256 + n++)
    }
  }
  const inv = new Map<string, number>()
  bs.forEach((b, i) => inv.set(String.fromCodePoint(cs[i]), b))
  return inv
})()

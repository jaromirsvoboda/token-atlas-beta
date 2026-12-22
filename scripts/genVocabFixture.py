#!/usr/bin/env python3
"""Expected token ids for the three Hugging Face encodings, from the Python reference.

Reads the committed, pinned vocab files (src/lib/data/vocab/<id>.tokenizer.json.gz,
made by scripts/fetchVocabs.py), encodes every string in the sample list with the
reference `tokenizers` library, and writes
src/lib/data/vocab/reference-ids.json for src/lib/tokenize.newEncodings.test.ts.

Special tokens are read as ordinary text, as on the page: a typed
"<|endoftext|>" is not one token there.

Run:  python3 scripts/genVocabFixture.py <samples.json>
<samples.json> is a JSON array of strings. Needs `pip install tokenizers`.
Strings are kept as they are, so the output is the sample set plus its ids.
"""
import gzip
import json
import pathlib
import sys

from tokenizers import Tokenizer

VOCAB = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'lib' / 'data' / 'vocab'
IDS = ['gemma4', 'qwen35', 'deepseek4']


def main(samples_path: str) -> None:
    samples = json.loads(pathlib.Path(samples_path).read_text(encoding='utf-8'))
    out = {'texts': samples}
    for ident in IDS:
        raw = gzip.decompress((VOCAB / f'{ident}.tokenizer.json.gz').read_bytes())
        tok = Tokenizer.from_str(raw.decode('utf-8'))
        tok.encode_special_tokens = True
        out[ident] = [tok.encode(s, add_special_tokens=False).ids for s in samples]
    (VOCAB / 'reference-ids.json').write_text(
        json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(samples)} texts x {len(IDS)} tokenizers')


if __name__ == '__main__':
    main(sys.argv[1])

#!/usr/bin/env python3
"""Fetch the Hugging Face tokenizer files behind the three newer encodings.

Writes, per encoding id, into src/lib/data/vocab/:
  <id>.tokenizer.json.gz   minified tokenizer.json, gzip -9
  <id>.config.json         minified tokenizer_config.json (chat_template dropped)

Every download is taken at a pinned commit and checked against a hard-coded
sha256, so the build does not drift when a repo is updated. To move a pin:
resolve the new commit at https://huggingface.co/api/models/<repo>/revision/main,
update REV and the two hashes, rerun, and update vocab/LICENSES.md.

Run:  python3 scripts/fetchVocabs.py
(the fixture of expected ids is made by scripts/genVocabFixture.py)
"""
import gzip
import hashlib
import json
import pathlib
import subprocess
import sys

OUT = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'lib' / 'data' / 'vocab'

# id -> (repo, pinned revision, sha256 of tokenizer.json, sha256 of tokenizer_config.json)
SOURCES = {
    'gemma4': (
        'google/gemma-4-E4B-it',
        '4ecc2ba63bcac23ba4a767fc87025b1450f84c9c',
        '91d9cf86906f78e197021fda88214d448e5c120665d0243a8e776e046986c6bc',
        '9f4fec4b1dc6ecddf8f4a92e9caea5971c0e67d81309f3f9066a2bee8c362633',
    ),
    'qwen35': (
        'Qwen/Qwen3.6-27B',
        '1cda14dd71a3f47115850eb790f416f165da1cb5',
        '5f9e4d4901a92b997e463c1f46055088b6cca5ca61a6522d1b9f64c4bb81cb42',
        'a39230de929388c748904265340616449f3bdeeb324d99385c6243d0577f98ed',
    ),
    'deepseek4': (
        'deepseek-ai/DeepSeek-V4.1-Flash',
        '314113f8a7dadb388215396ba5fbee2c610a04d6',
        'c90dfa01249db1be4245780a052ede752e1361c612ac6d08e2bdada7d599476b',
        '6ac8c8dc065ed118161d02dd532749ae3f52c243deac27872134fae2f50d8547',
    ),
}

# Config keys that only matter for chat prompts, not for splitting plain text.
CONFIG_DROP = {'chat_template'}


def download(repo: str, rev: str, name: str, want: str) -> bytes:
    url = f'https://huggingface.co/{repo}/resolve/{rev}/{name}'
    # curl, not urllib: follows the CDN redirect and keeps the proxy rules of the host.
    body = subprocess.run(['curl', '-fsSL', url], check=True, capture_output=True).stdout
    got = hashlib.sha256(body).hexdigest()
    if got != want:
        sys.exit(f'sha256 mismatch for {repo}@{rev}/{name}: {got} != {want}')
    return body


def minify(obj) -> bytes:
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for ident, (repo, rev, tok_sha, cfg_sha) in SOURCES.items():
        tok = json.loads(download(repo, rev, 'tokenizer.json', tok_sha))
        cfg = json.loads(download(repo, rev, 'tokenizer_config.json', cfg_sha))
        for key in CONFIG_DROP:
            cfg.pop(key, None)
        # mtime=0 keeps the .gz byte-identical between runs.
        gz = gzip.compress(minify(tok), compresslevel=9, mtime=0)
        (OUT / f'{ident}.tokenizer.json.gz').write_bytes(gz)
        (OUT / f'{ident}.config.json').write_bytes(minify(cfg))
        total += len(gz)
        print(f'{ident}: {len(gz):>9} bytes gz  ({repo}@{rev[:10]})')
    print(f'total gz: {total} bytes')


if __name__ == '__main__':
    main()

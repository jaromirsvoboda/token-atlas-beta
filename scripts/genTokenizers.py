#!/usr/bin/env python3
"""Offline precompute for the "four algorithms, one word" comparator.

Trains three subword tokenizers — BPE, WordPiece, Unigram — on the SAME corpus
with the SAME vocab budget, so the only variable is the algorithm. Exports each
model (vocab / merges / scores) plus HF ground-truth segmentations for a fixed
demo word-set, to src/lib/data/mini-tokenizers.json. The JS side reimplements
the three encoders and is unit-tested against these ground-truth segmentations.

Run:  python3 scripts/genTokenizers.py   (needs `tokenizers`; fetches a corpus)
"""
import json
import re
import urllib.request
from pathlib import Path

from tokenizers import Tokenizer, models, trainers, pre_tokenizers

VOCAB_SIZE = 1000
# Public-domain corpus: Lewis Carroll, "Alice's Adventures in Wonderland"
# (Project Gutenberg #11). Fetched once at gen time.
CORPUS_URL = "https://www.gutenberg.org/files/11/11-0.txt"

DEMO_WORDS = [
    "tokenization", "unhappiness", "transformers", "internationalization",
    "lowering", "unbelievable", "rabbithole", "wonderland", "antidisestablishment",
]


def fetch_corpus() -> list[str]:
    raw = urllib.request.urlopen(CORPUS_URL, timeout=60).read().decode("utf-8", "replace")
    # crude Gutenberg header/footer strip
    start = raw.find("*** START")
    end = raw.find("*** END")
    body = raw[raw.find("\n", start) + 1 : end] if start != -1 and end != -1 else raw
    # lowercase alphabetic words only — keeps the demo single-pretoken & marker-free
    # lowercase alphabetic words only — keeps the demo single-pretoken & marker-free.
    # Demo words are deliberately NOT injected, so they fragment into learned subwords.
    return re.findall(r"[a-z]+", body.lower())


def train(model, trainer, corpus: list[str]) -> Tokenizer:
    tok = Tokenizer(model)
    tok.pre_tokenizer = pre_tokenizers.Whitespace()
    tok.train_from_iterator([" ".join(corpus)], trainer)
    return tok


def main() -> None:
    corpus = fetch_corpus()
    print(f"corpus: {len(corpus)} words, {len(set(corpus))} unique")

    bpe = train(
        models.BPE(unk_token="[UNK]"),
        trainers.BpeTrainer(vocab_size=VOCAB_SIZE, special_tokens=["[UNK]"], show_progress=False),
        corpus,
    )
    wp = train(
        models.WordPiece(unk_token="[UNK]", max_input_chars_per_word=200),
        trainers.WordPieceTrainer(
            vocab_size=VOCAB_SIZE, special_tokens=["[UNK]"],
            continuing_subword_prefix="##", show_progress=False,
        ),
        corpus,
    )
    uni = train(
        models.Unigram(),
        trainers.UnigramTrainer(
            vocab_size=VOCAB_SIZE, special_tokens=["[UNK]"], unk_token="[UNK]",
            show_progress=False,
        ),
        corpus,
    )

    # --- export the model internals the JS encoders need ---
    bpe_state = json.loads(bpe.to_str())["model"]
    uni_state = json.loads(uni.to_str())["model"]

    out = {
        "generatedBy": "scripts/genTokenizers.py",
        "source": "Lewis Carroll, Alice's Adventures in Wonderland (Project Gutenberg #11, public domain)",
        "vocabSize": VOCAB_SIZE,
        "bpe": {
            "vocab": bpe_state["vocab"],
            "merges": bpe_state["merges"],
        },
        "wordpiece": {
            "vocab": sorted(wp.get_vocab().keys()),
            "continuingPrefix": "##",
            "unk": "[UNK]",
            "maxInputChars": 200,
        },
        "unigram": {
            # list of [piece, log-score]
            "pieces": uni_state["vocab"],
            "unkId": uni_state.get("unk_id", 0),
        },
        # HF ground truth: the exact tokens each tokenizer emits for the demo words
        "groundTruth": {
            w: {
                "bpe": bpe.encode(w).tokens,
                "wordpiece": wp.encode(w).tokens,
                "unigram": uni.encode(w).tokens,
            }
            for w in DEMO_WORDS
        },
        "demoWords": DEMO_WORDS,
    }

    target = Path(__file__).resolve().parent.parent / "src/lib/data/mini-tokenizers.json"
    target.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {target}")
    for w in DEMO_WORDS:
        gt = out["groundTruth"][w]
        print(f"  {w:24} BPE={gt['bpe']}  WP={gt['wordpiece']}  UNI={gt['unigram']}")


if __name__ == "__main__":
    main()

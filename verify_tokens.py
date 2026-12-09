import tiktoken

def verify():
    gpt2 = tiktoken.get_encoding("gpt2")
    cl100k = tiktoken.get_encoding("cl100k_base")
    o200k = tiktoken.get_encoding("o200k_base")

    gpt2_tokens = [
        (43453, " SolidGoldMagikarp"),
        (37444, " petertodd"),
        (42090, " TheNitromeFan"),
        (36173, " RandomRedditor"),
        (30906, "rawdownloadcloneembedreportprint"),
        (30212, " externalToEVA"),
        (23282, " davidjl")
    ]
    
    o200k_tokens = [
        (147008, "无码AV"),
        (99494, " 亚洲AV"),
        (182292, " 天天中彩票APP"),
        (193819, "亚洲AV"),
        (3914, "\n//"),
        (24091, "\r\n//")
    ]
    
    cl100k_tokens = [
        (99168, "SmartyHeaderCode")
    ]

    all_good = True
    for id_val, expected_str in gpt2_tokens:
        decoded = gpt2.decode([id_val])
        if decoded != expected_str:
            print(f"GPT-2 Mismatch for {id_val}: expected {repr(expected_str)}, got {repr(decoded)}")
            all_good = False

    for id_val, expected_str in o200k_tokens:
        decoded = o200k.decode([id_val])
        if decoded != expected_str:
            print(f"O200K Mismatch for {id_val}: expected {repr(expected_str)}, got {repr(decoded)}")
            all_good = False

    for id_val, expected_str in cl100k_tokens:
        decoded = cl100k.decode([id_val])
        if decoded != expected_str:
            print(f"CL100K Mismatch for {id_val}: expected {repr(expected_str)}, got {repr(decoded)}")
            all_good = False

    if all_good:
        print("All anomalous tokens verified successfully!")
    else:
        print("Verification failed!")

if __name__ == "__main__":
    verify()

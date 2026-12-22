import random
def sample(intensity=0, threshold=3, policy="adaptive", enabled=True, detection=95, false_rate=0):
    normal=random.uniform(1.2,1.7)
    attack=max(0,intensity)*random.uniform(.85,1.15)
    detected=attack>threshold
    if policy not in ("adaptive", "limit", "observe"):
        raise ValueError("unknown policy")
    filtering = enabled and detected and policy != "observe"
    ratio = 0
    if filtering:
        ratio = 1 - threshold / attack if policy == "limit" else detection / 100
    false_drop = normal * false_rate / 100 if filtering else 0
    forwarded=normal-false_drop+attack*(1-ratio)
    return dict(falseDrop=false_drop,normal=normal,attack=attack,ingress=normal+attack,forwarded=forwarded,detected=detected,blocked=attack*ratio,delivery=(1-false_drop/normal)*min(1,5/forwarded if forwarded else 1),ratio=ratio)


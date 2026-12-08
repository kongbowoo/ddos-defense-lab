import random
def sample(intensity=0, threshold=3, policy="adaptive", enabled=True):
    normal=random.uniform(1.2,1.7)
    attack=max(0,intensity)*random.uniform(.85,1.15)
    detected=attack>threshold
    ratio={"adaptive":.95,"limit":.7,"observe":0}[policy] if enabled and detected else 0
    forwarded=normal+attack*(1-ratio)
    return dict(normal=normal,attack=attack,ingress=normal+attack,forwarded=forwarded,detected=detected,blocked=attack*ratio,delivery=min(1,5/forwarded),ratio=ratio)

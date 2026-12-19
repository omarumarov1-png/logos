import asyncio, json, os, sys, edge_tts
sys.path.insert(0, os.path.dirname(__file__)); from translit import monotonic
L=json.load(open('../app/public/data/lemmas.json'))['lemmas']
OUT='../app/public/audio/w/'; os.makedirs(OUT,exist_ok=True)
async def one(l,sem):
    p=f"{OUT}{l['id']:03d}.mp3"
    if os.path.exists(p) and os.path.getsize(p)>500: return
    text=monotonic(l['ar'])
    async with sem:
        for t in range(5):
            try: await edge_tts.Communicate(text,'el-GR-NestorasNeural',rate='-15%').save(p); return
            except Exception: await asyncio.sleep(2+t*3)
        print('FAIL',l['id'],text)
async def main():
    sem=asyncio.Semaphore(6); await asyncio.gather(*(one(l,sem) for l in L))
asyncio.run(main()); print('done', len(os.listdir(OUT)))

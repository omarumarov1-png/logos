# Voice the reading section: every distinct word (audio/r/w/N.mp3) and every verse (audio/r/v/N.mp3).
import asyncio, json, os, edge_tts
T = json.load(open('reading_tts.json'))
OUT = '../app/public/audio/r/'
async def one(kind, i, text, sem):
    os.makedirs(OUT + kind, exist_ok=True); p = f'{OUT}{kind}/{int(i):03d}.mp3'
    if os.path.exists(p) and os.path.getsize(p) > 500: return
    async with sem:
        for t in range(5):
            try:
                await asyncio.wait_for(edge_tts.Communicate(text, 'el-GR-NestorasNeural', rate='-15%' if kind != 'v' else '-20%').save(p), 60); return
            except Exception: await asyncio.sleep(2 + t * 3)
        print('FAIL', kind, i)
async def main():
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*(one(k, i, s, sem) for k in ('w', 'v', 'p') for i, s in T[k].items()))
asyncio.run(main()); print('done', *[len(os.listdir(OUT + k)) for k in ('w', 'v', 'p')])

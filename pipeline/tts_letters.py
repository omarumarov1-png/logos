import asyncio, os, edge_tts
NAMES = ['άλφα','βήτα','γάμμα','δέλτα','έψιλον','ζήτα','ήτα','θήτα','γιώτα','κάππα','λάμδα','μι','νι','ξι','όμικρον','πι','ρο','σίγμα','ταυ','ύψιλον','φι','χι','ψι','ωμέγα']
async def main():
    for i, n in enumerate(NAMES):
        p = f'../app/public/audio/r/l/{i+1:02d}.mp3'
        if not os.path.exists(p): await edge_tts.Communicate(n, 'el-GR-NestorasNeural', rate='-15%').save(p)
asyncio.run(main()); print(len(os.listdir('../app/public/audio/r/l')))

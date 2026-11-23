"""Genera la voz (es-CL) del video de Cocina, una pista por escena, con el tiempo de cada palabra.

Uso:  python scripts/voz-cocina.py
Sale: public/cocina/voz-<escena>.mp3 y src/cocina-voz.json (palabras + duración de cada escena)
"""
import asyncio, json, os
import edge_tts

VOZ = "es-CL-CatalinaNeural"
RATE = "+8%"

# Guion: una línea por escena. Cambiar aquí y volver a correr.
GUION = [
    ("hook",    "¿Qué cocino hoy? Y en el súper… se te olvidó la mitad."),
    ("reveal",  "Llegó Cocina, lo nuevo de Calorú Pro."),
    ("gustos",  "Calorú mira lo que comes de verdad: marraqueta, palta, pollo… y aprende tus gustos."),
    ("recetas", "Con eso te arma recetas a tu medida, con las calorías que te quedan hoy."),
    ("receta",  "Ingredientes, pasos y macros. La registras en un toque."),
    ("lista",   "Y los ingredientes pasan solitos a tu lista de compras, ordenada por pasillo."),
    ("cta",     "Cocina, en Calorú Pro. Descárgala gratis en Google Play."),
]

AQUI = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(AQUI, "..", "public", "cocina")
OUT_JSON = os.path.join(AQUI, "..", "src", "cocina-voz.json")


async def una(nombre, texto):
    com = edge_tts.Communicate(texto, VOZ, rate=RATE, boundary="WordBoundary")
    palabras, audio = [], bytearray()
    async for ch in com.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            # offset/duration vienen en unidades de 100 ns
            palabras.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
    with open(os.path.join(PUB, f"voz-{nombre}.mp3"), "wb") as f:
        f.write(audio)
    fin = (palabras[-1]["t"] + palabras[-1]["d"]) if palabras else 1.0
    return {"id": nombre, "texto": texto, "palabras": palabras, "fin": round(fin, 3)}


async def main():
    os.makedirs(PUB, exist_ok=True)
    escenas = [await una(n, t) for n, t in GUION]
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump({"voz": VOZ, "escenas": escenas}, f, ensure_ascii=False, indent=1)
    for e in escenas:
        print(f'{e["id"]:8s} {e["fin"]:5.2f}s  {len(e["palabras"])} palabras')


asyncio.run(main())

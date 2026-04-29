from fastapi import FastAPI
from src.ingestion.load_data import carregar_dados

app = FastAPI()

@app.get("/media-renda")
def media_renda():
    df = carregar_dados("data/raw/PNADC_2016.txt", 10000)
    return {"media": float(df["rendimento"].mean())}
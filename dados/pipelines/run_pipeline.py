from src.ingestion.load_data import carregar_dados
from src.processing.cleaning import limpar_dados
from src.analysis.stats import resumo_estatistico

def run():
    df = carregar_dados("data/raw/PNADC_2016.txt", 100000)
    df = limpar_dados(df)

    stats = resumo_estatistico(df)
    print(stats)

if __name__ == "__main__":
    run()